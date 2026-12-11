import { type Locator } from '@playwright/test';

/**
 * Returns the typical (median) hue, in degrees 0-360, of the colourful pixels of an <img>.
 * Reference points: 0 = red, 30 = orange, 60 = yellow, 120 = green, 240 = blue.
 *
 * Grey/white/very dark pixels (background, shadows) are ignored.
 * Returns null when the image has no colourful pixels.
 *
 * The image is drawn to a small canvas inside the browser and its pixels are read there.
 * This works because the product images are served from the same origin as the page.
 */
export async function getDominantHue(image: Locator): Promise<number | null> {
  return image.evaluate(async (el) => {
    const img = el as HTMLImageElement;
    await img.decode();

    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas is not available');
    ctx.drawImage(img, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);

    const hues: number[] = [];
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i] / 255;
      const g = data[i + 1] / 255;
      const b = data[i + 2] / 255;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const delta = max - min;
      if (max === 0 || delta / max < 0.45 || max < 0.35) continue; // not colourful enough

      let hue: number;
      if (max === r) hue = 60 * (((g - b) / delta) % 6);
      else if (max === g) hue = 60 * ((b - r) / delta + 2);
      else hue = 60 * ((r - g) / delta + 4);
      if (hue < 0) hue += 360;

      // Shift hues above 180 to negative values so red (around 0) does not split in two halves.
      hues.push(hue > 180 ? hue - 360 : hue);
    }

    if (hues.length < 20) return null;
    hues.sort((a, b) => a - b);
    const median = hues[Math.floor(hues.length / 2)];
    return (median + 360) % 360;
  });
}

/** Smallest angle between two hues, from 0 to 180 degrees. */
export function hueDistance(a: number, b: number): number {
  const diff = Math.abs(a - b) % 360;
  return diff > 180 ? 360 - diff : diff;
}
