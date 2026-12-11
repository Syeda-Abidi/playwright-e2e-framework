import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { type CustomerInfo } from '../data/checkout';

export class CheckoutPage extends BasePage {
  // Step one: customer information
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly errorMessage: Locator;

  // Step two: overview
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;

  // Complete
  readonly completeHeader: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.errorMessage = page.getByTestId('error');

    this.subtotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');

    this.completeHeader = page.getByTestId('complete-header');
  }

  async fillCustomerInfo(info: CustomerInfo): Promise<void> {
    await this.firstNameInput.fill(info.firstName);
    await this.lastNameInput.fill(info.lastName);
    await this.postalCodeInput.fill(info.postalCode);
    await this.continueButton.click();
  }

  /** Reads a label like "Item total: $39.98" and returns 39.98. */
  static parseAmount(text: string | null): number {
    const match = text?.match(/\$(\d+(?:\.\d{2})?)/);
    if (!match) throw new Error(`No amount found in "${text}"`);
    return Number(match[1]);
  }

  async getTotals(): Promise<{ subtotal: number; tax: number; total: number }> {
    return {
      subtotal: CheckoutPage.parseAmount(await this.subtotalLabel.textContent()),
      tax: CheckoutPage.parseAmount(await this.taxLabel.textContent()),
      total: CheckoutPage.parseAmount(await this.totalLabel.textContent()),
    };
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}
