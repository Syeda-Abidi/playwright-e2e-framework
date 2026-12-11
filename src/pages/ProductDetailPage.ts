import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductDetailPage extends BasePage {
  readonly name: Locator;
  readonly price: Locator;
  readonly image: Locator;

  constructor(page: Page) {
    super(page);
    this.name = page.getByTestId('inventory-item-name');
    this.price = page.getByTestId('inventory-item-price');
    this.image = page.locator('img.inventory_details_img');
  }

  /** Opens a product detail page directly, e.g. id=3 → /inventory-item.html?id=3 */
  async goto(id: number): Promise<void> {
    await this.page.goto(`/inventory-item.html?id=${id}`);
  }
}
