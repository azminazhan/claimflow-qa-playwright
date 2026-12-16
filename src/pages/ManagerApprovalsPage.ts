import { expect, Locator, Page } from '@playwright/test';

export class ManagerApprovalsPage {
  readonly budgetProgressCard: Locator;
  readonly budgetProgressBar: Locator;
  readonly budgetWarningBanner: Locator;
  readonly rejectModal: Locator;
  readonly rejectionReasonInput: Locator;
  readonly rejectFormError: Locator;
  readonly confirmRejectButton: Locator;

  constructor(private readonly page: Page) {
    this.budgetProgressCard = page.getByTestId('budget-progress-card');
    this.budgetProgressBar = page.getByTestId('budget-progress-bar');
    this.budgetWarningBanner = page.getByTestId('budget-warning-banner');
    this.rejectModal = page.getByTestId('reject-modal');
    this.rejectionReasonInput = page.getByTestId('rejection-reason-input');
    this.rejectFormError = page.getByTestId('reject-form-error');
    this.confirmRejectButton = page.getByTestId('confirm-reject-button');
  }

  async goto() {
    await this.page.goto('/approvals');
    await expect(this.budgetProgressCard).toBeVisible();
  }

  statusBadge(requestId: number): Locator {
    return this.page.getByTestId(`status-badge-${requestId}`);
  }

  async approveRequest(requestId: number) {
    const approveResponsePromise = this.page.waitForResponse(
      (res) =>
        res.request().method() === 'PATCH' &&
        res.url().includes(`/api/requests/${requestId}/approve`)
    );
    await this.page.getByTestId(`approve-request-${requestId}`).click();
    const approveResponse = await approveResponsePromise;
    expect(approveResponse.status()).toBe(200);
    await expect(this.page.getByTestId(`approve-request-${requestId}`)).toBeHidden();
  }

  async openRejectModal(requestId: number) {
    await this.page.getByTestId(`reject-request-${requestId}`).click();
    await expect(this.rejectModal).toBeVisible();
  }

  async submitRejection(reason: string) {
    await this.rejectionReasonInput.fill(reason);
    await this.confirmRejectButton.click();
  }
}
