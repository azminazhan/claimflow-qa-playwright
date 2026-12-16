import { test, expect } from '../../src/fixtures/roleFixtures';
import { ManagerApprovalsPage } from '../../src/pages/ManagerApprovalsPage';
import { buildExpensePayload, uniqueTag } from '../../src/utils/testData';

test.describe('Manager Reject Validation & Budget Overflow Warning @regression', () => {
  test('reject modal blocks empty reason and accepts valid rejection reason', async ({
    managerPage,
    requestsApi,
    employeeToken,
  }) => {
    // Seed a PENDING request via API (fast hybrid setup)
    const title = uniqueTag('Reject Validation Claim');
    const createRes = await requestsApi.createRequest(
      employeeToken,
      buildExpensePayload({ title, category: 'TRAVEL', amount_rm: 150, status: 'PENDING' })
    );
    expect([200, 201]).toContain(createRes.status());
    const { id } = await createRes.json();

    const managerApprovals = new ManagerApprovalsPage(managerPage);
    await managerApprovals.goto();

    // Attempt reject with whitespace-only reason -> must stay open and show form error
    await managerApprovals.openRejectModal(id);
    await managerApprovals.submitRejection('   ');
    await expect(managerApprovals.rejectFormError).toBeVisible();
    await expect(managerApprovals.rejectModal).toBeVisible();

    // Provide a valid reason -> transitions to REJECTED and leaves the Pending Queue
    const rejectionReason = 'Receipt date outside claim policy window';
    const rejectResponsePromise = managerPage.waitForResponse(
      (res) =>
        res.request().method() === 'PATCH' &&
        res.url().includes(`/api/requests/${id}/reject`)
    );
    await managerApprovals.submitRejection(rejectionReason);
    const rejectResponse = await rejectResponsePromise;
    expect(rejectResponse.status()).toBe(200);
    await expect(managerApprovals.rejectModal).toBeHidden();
    await expect(managerPage.getByTestId(`reject-request-${id}`)).toBeHidden();

    const detailRes = await requestsApi.getRequestById(employeeToken, id);
    expect(detailRes.status()).toBe(200);
    const detail = await detailRes.json();
    expect(detail.status).toBe('REJECTED');
    expect(detail.rejection_reason).toBe(rejectionReason);
  });

  test('approving a request that exceeds monthly budget displays budget-warning-banner', async ({
    managerPage,
    requestsApi,
    employeeToken,
  }) => {
    // Dynamically create a PENDING request large enough to exceed RM 5,000 Engineering budget
    const overflowTitle = uniqueTag('Budget Overflow Hardware');
    const createRes = await requestsApi.createRequest(
      employeeToken,
      buildExpensePayload({
        title: overflowTitle,
        category: 'EQUIPMENT',
        amount_rm: 5200,
        status: 'PENDING',
      })
    );
    expect([200, 201]).toContain(createRes.status());
    const { id } = await createRes.json();

    const managerApprovals = new ManagerApprovalsPage(managerPage);
    await managerApprovals.goto();
    await expect(managerApprovals.budgetProgressBar).toBeVisible();

    await managerApprovals.approveRequest(id);
    await expect(managerApprovals.budgetWarningBanner).toBeVisible();
  });
});
