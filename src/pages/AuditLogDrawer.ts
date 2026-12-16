import { expect, Locator, Page } from '@playwright/test';

export class AuditLogDrawer {
  readonly modal: Locator;
  readonly receiptLink: Locator;

  constructor(private readonly page: Page) {
    this.modal = page.getByTestId('audit-log-modal');
    this.receiptLink = page.getByTestId('audit-receipt-link');
  }

  async expectOpen() {
    await expect(this.modal).toBeVisible();
  }

  async expectActionsPresent(actions: string[]) {
    for (const action of actions) {
      await expect(this.modal).toContainText(action);
    }
  }

  async close() {
    const closeBtn = this.modal.getByRole('button', { name: /close/i });
    if (await closeBtn.isVisible()) {
      await closeBtn.click();
    } else {
      await this.page.keyboard.press('Escape');
    }
    await expect(this.modal).toBeHidden();
  }
}
