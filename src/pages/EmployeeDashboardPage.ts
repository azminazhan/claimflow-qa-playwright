import { expect, Locator, Page } from '@playwright/test';
import { ExpenseCategory } from '../utils/testData';

export class EmployeeDashboardPage {
  readonly filterStatus: Locator;
  readonly filterCategory: Locator;
  readonly requestsTable: Locator;
  readonly newRequestModal: Locator;
  readonly saveDraftButton: Locator;
  readonly submitNewRequestButton: Locator;
  readonly logoutButton: Locator;

  constructor(private readonly page: Page) {
    this.filterStatus = page.getByTestId('filter-status');
    this.filterCategory = page.getByTestId('filter-category');
    this.requestsTable = page.getByTestId('employee-requests-table');
    this.newRequestModal = page.getByTestId('new-request-modal');
    this.saveDraftButton = page.getByTestId('save-draft-button');
    this.submitNewRequestButton = page.getByTestId('submit-new-request-button');
    this.logoutButton = page.getByTestId('logout-button');
  }

  async goto() {
    await this.page.goto('/dashboard');
    await expect(this.requestsTable).toBeVisible();
  }

  async openNewRequestModal() {
    await this.page.getByRole('button', { name: /new request/i }).click();
    await expect(this.newRequestModal).toBeVisible();
  }

  async createRequest(input: {
    title: string;
    category: ExpenseCategory;
    amountRm: number;
    receiptPath?: string;
    mode: 'DRAFT' | 'PENDING';
  }) {
    await this.openNewRequestModal();
    await this.newRequestModal.getByLabel(/title/i).fill(input.title);
    await this.newRequestModal.getByLabel(/category/i).selectOption(input.category);
    await this.newRequestModal.getByLabel(/amount/i).fill(String(input.amountRm));

    if (input.receiptPath) {
      await this.newRequestModal.locator('input[type="file"]').setInputFiles(input.receiptPath);
    }

    if (input.mode === 'DRAFT') {
      await this.saveDraftButton.click();
    } else {
      await this.submitNewRequestButton.click();
    }

    await expect(this.newRequestModal).toBeHidden();
    await expect(this.requestsTable).toContainText(input.title);
  }

  statusBadge(requestId: number): Locator {
    return this.page.getByTestId(`status-badge-${requestId}`);
  }

  async submitDraft(requestId: number) {
    await this.page.getByTestId(`submit-request-${requestId}`).click();
    await expect(this.statusBadge(requestId)).toHaveAttribute('data-status', 'PENDING');
  }

  async openAuditLog(requestId: number) {
    await this.page.getByTestId(`view-audit-log-${requestId}`).click();
  }

  rowByTitle(title: string): Locator {
    return this.requestsTable.locator('tr', { hasText: title });
  }
}
