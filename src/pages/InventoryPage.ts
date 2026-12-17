import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class InventoryPage extends BasePage {
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly itemImages: Locator;
  readonly removeButtons: Locator;
  readonly sortSelect: Locator;

  constructor(page: Page) {
    super(page);
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.itemImages = page.locator('img.inventory_item_img');
    this.removeButtons = page.getByRole('button', { name: 'Remove' });
    this.sortSelect = page.getByTestId('product-sort-container');
  }

  async goto(): Promise<void> {
    await this.page.goto('/inventory.html');
  }

  /** Converts a product name to Sauce Demo's id format, e.g. "Sauce Labs Backpack" → "sauce-labs-backpack". */
  private static slug(productName: string): string {
    return productName.toLowerCase().replace(/ /g, '-');
  }

  addToCartButton(productName: string): Locator {
    return this.page.getByTestId(`add-to-cart-${InventoryPage.slug(productName)}`);
  }

  removeButton(productName: string): Locator {
    return this.page.getByTestId(`remove-${InventoryPage.slug(productName)}`);
  }

  async addToCart(...productNames: string[]): Promise<void> {
    for (const name of productNames) {
      await this.addToCartButton(name).click();
    }
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortSelect.selectOption(option);
  }

  async getNames(): Promise<string[]> {
    return this.itemNames.allTextContents();
  }

  async getPrices(): Promise<number[]> {
    const texts = await this.itemPrices.allTextContents();
    return texts.map((t) => Number(t.replace('$', '')));
  }

  /** The product list as { name: price }, so it can be compared with the expected catalog. */
  async getCatalog(): Promise<Record<string, number>> {
    const names = await this.getNames();
    const prices = await this.getPrices();
    return Object.fromEntries(names.map((name, i) => [name, prices[i]]));
  }

  async getImageSources(): Promise<(string | null)[]> {
    return this.itemImages.evaluateAll((imgs) => imgs.map((img) => img.getAttribute('src')));
  }
}
