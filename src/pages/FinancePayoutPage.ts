import { expect, Locator, Page } from '@playwright/test';
import { ExpenseCategory } from '../utils/testData';

export class FinancePayoutPage {
  readonly requestsTable: Locator;
  readonly payModal: Locator;
  readonly paymentRefInput: Locator;
  readonly payFormError: Locator;
  readonly confirmPayButton: Locator;

  constructor(private readonly page: Page) {
    this.requestsTable = page.getByTestId('finance-requests-table');
    this.payModal = page.getByTestId('pay-modal');
    this.paymentRefInput = page.getByTestId('payment-ref-input');
    this.payFormError = page.getByTestId('pay-form-error');
    this.confirmPayButton = page.getByTestId('confirm-pay-button');
  }

  async goto() {
    await this.page.goto('/finance');
    await expect(this.requestsTable).toBeVisible();
  }

  categorySpendBar(category: ExpenseCategory): Locator {
    return this.page.getByTestId(`category-spend-${category}`);
  }

  departmentBudgetCard(deptName: string): Locator {
    return this.page.getByTestId(`dept-budget-${deptName.toUpperCase()}`);
  }

  statusBadge(requestId: number): Locator {
    return this.page.getByTestId(`status-badge-${requestId}`);
  }

  async openPayModal(requestId: number) {
    await this.page.getByTestId(`pay-request-${requestId}`).click();
    await expect(this.payModal).toBeVisible();
  }

  async markAsPaid(requestId: number, paymentRef: string) {
    await this.openPayModal(requestId);
    await this.paymentRefInput.fill(paymentRef);
    await this.confirmPayButton.click();
    await expect(this.payModal).toBeHidden();
    await expect(this.statusBadge(requestId)).toHaveAttribute('data-status', 'PAID');
  }

  async openAuditLog(requestId: number) {
    await this.page.getByTestId(`view-audit-log-${requestId}`).click();
  }
}
