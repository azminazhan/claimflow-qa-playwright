import { test, expect } from '../../src/fixtures/roleFixtures';
import { FinancePayoutPage } from '../../src/pages/FinancePayoutPage';
import { buildExpensePayload, uniqueTag } from '../../src/utils/testData';

test.describe('Finance Analytics Dashboard & Payout Validation @regression', () => {
  test('renders category spend bars and validates payment reference before marking paid', async ({
    financePage,
    requestsApi,
    employeeToken,
    managerToken,
  }) => {
    // Seed an APPROVED claim via API so Finance test is independent of earlier UI tests
    const title = uniqueTag('Finance Payout Test');
    const createRes = await requestsApi.createRequest(
      employeeToken,
      buildExpensePayload({ title, category: 'SOFTWARE', amount_rm: 199, status: 'PENDING' })
    );
    expect([200, 201]).toContain(createRes.status());
    const { id } = await createRes.json();

    const approveRes = await requestsApi.approveRequest(managerToken, id);
    expect(approveRes.status()).toBe(200);

    const financePayout = new FinancePayoutPage(financePage);
    await financePayout.goto();

    // Verify all 4 spend-by-category bars render
    await expect(financePayout.categorySpendBar('TRAVEL')).toBeVisible();
    await expect(financePayout.categorySpendBar('EQUIPMENT')).toBeVisible();
    await expect(financePayout.categorySpendBar('SOFTWARE')).toBeVisible();
    await expect(financePayout.categorySpendBar('MEAL')).toBeVisible();

    // Empty payment reference must show validation error and keep modal open
    await financePayout.openPayModal(id);
    await financePayout.paymentRefInput.fill('   ');
    await financePayout.confirmPayButton.click();
    await expect(financePayout.payFormError).toBeVisible();
    await expect(financePayout.payModal).toBeVisible();

    // Valid payment reference succeeds
    const paymentRef = `BANK-REF-${Date.now()}`;
    await financePayout.paymentRefInput.fill(paymentRef);
    await financePayout.confirmPayButton.click();
    await expect(financePayout.payModal).toBeHidden();
    await expect(financePayout.statusBadge(id)).toHaveAttribute('data-status', 'PAID');
  });
});
