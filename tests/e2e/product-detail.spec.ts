import { test as base, expect } from '../../src/fixtures/test-fixtures';
import { ProductDetailPage } from '../../src/pages/ProductDetailPage';
import { getDominantHue, hueDistance } from '../../src/utils/imageColor';

// Item 3 on the detail page: "Test.allTheThings() T-Shirt (Red)".
const ITEM_ID = 3;
const EXPECTED_NAME = 'Test.allTheThings() T-Shirt (Red)';
const EXPECTED_IMAGE = /red-tatt/;

// "Red" in the title means the product photo should be clearly red.
// Hue is measured in degrees: 0 = red, 30 = orange. ±8° counts as "clearly red".
const RED_HUE = 0;
const RED_TOLERANCE = 8;

const test = base.extend<{ detailPage: ProductDetailPage }>({
  detailPage: async ({ page }, use) => {
    await use(new ProductDetailPage(page));
  },
});

test.describe('Product detail page: item 3', () => {
  test.beforeEach(async ({ detailPage }) => {
    await detailPage.goto(ITEM_ID);
  });

  // Passing test: the data is what the app intends. It protects against unrelated regressions.
  test('shows the expected title and image file', { tag: '@regression' }, async ({ detailPage }) => {
    await expect(detailPage.name).toHaveText(EXPECTED_NAME);
    await expect(detailPage.image).toHaveAttribute('src', EXPECTED_IMAGE);
  });

  // KNOWN DEFECTS. Each test describes the CORRECT behaviour and is marked as expected to fail.
  // The suite stays green while the bug exists, and turns red when the bug is fixed
  // (then remove the test.fail line).

  test('product title is human readable', { tag: '@regression' }, async ({ detailPage }) => {
    test.fail(true, 'Known defect 1: the title looks like code ("Test.allTheThings()")');

    // A product name should read like a name, not like a function call.
    await expect(detailPage.name).not.toContainText('()');
  });

  test('product photo colour matches the colour in the title', { tag: '@regression' }, async ({
    detailPage,
  }) => {
    test.fail(true, 'Known defect 2: the title says "Red" but the shirt in the photo is orange');

    const hue = await getDominantHue(detailPage.image);

    expect(hue, 'the photo should contain a clearly coloured product').not.toBeNull();
    const distance = hueDistance(hue as number, RED_HUE);
    expect(distance, `photo hue is ${hue?.toFixed(1)}° (0° = red, 30° = orange)`).toBeLessThanOrEqual(
      RED_TOLERANCE,
    );
  });
});
