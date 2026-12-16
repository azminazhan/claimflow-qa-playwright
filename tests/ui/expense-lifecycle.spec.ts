import { test, expect } from '../../src/fixtures/roleFixtures';
import { AuditLogDrawer } from '../../src/pages/AuditLogDrawer';
import { EmployeeDashboardPage } from '../../src/pages/EmployeeDashboardPage';
import { FinancePayoutPage } from '../../src/pages/FinancePayoutPage';
import { ManagerApprovalsPage } from '../../src/pages/ManagerApprovalsPage';
import { SAMPLE_FILES, uniqueTag } from '../../src/utils/testData';

test.describe('End-to-End Multi-Role Expense Lifecycle @smoke @regression', () => {
  test('Employee creates & submits with receipt -> Manager approves -> Finance pays -> Audit trail verified', async ({
    employeePage,
    managerPage,
    financePage,
    requestsApi,
    employeeToken,
  }) => {
    const claimTitle = uniqueTag('E2E Team Monitor');
    const paymentRef = `PAY-E2E-${Date.now()}`;

    // 1. Employee creates a DRAFT claim with a valid PNG receipt via UI
    const employeeDashboard = new EmployeeDashboardPage(employeePage);
    await employeeDashboard.goto();
    await employeeDashboard.createRequest({
      title: claimTitle,
      category: 'EQUIPMENT',
      amountRm: 245,
      receiptPath: SAMPLE_FILES.validPng,
      mode: 'DRAFT',
    });

    // Resolve the newly created request ID via API for deterministic row targeting
    const listRes = await requestsApi.listRequests(employeeToken, { status: 'DRAFT' });
    expect(listRes.status()).toBe(200);
    const items = (await listRes.json()) as Array<{ id: number; title: string }>;
    const created = items.find((item) => item.title === claimTitle);
    expect(created, `Could not find created claim "${claimTitle}" via API`).toBeTruthy();
    const requestId = created!.id;

    // Submit DRAFT -> PENDING in UI
    await expect(employeeDashboard.statusBadge(requestId)).toHaveAttribute('data-status', 'DRAFT');
    await employeeDashboard.submitDraft(requestId);

    // 2. Manager approves the PENDING claim in UI
    const managerApprovals = new ManagerApprovalsPage(managerPage);
    await managerApprovals.goto();
    await managerApprovals.approveRequest(requestId);

    // 3. Finance marks the APPROVED claim as PAID in UI
    const financePayout = new FinancePayoutPage(financePage);
    await financePayout.goto();
    await financePayout.markAsPaid(requestId, paymentRef);

    // 4. Verify complete Audit Log timeline & receipt link in AuditLogDrawer
    await financePayout.openAuditLog(requestId);
    const auditDrawer = new AuditLogDrawer(financePage);
    await auditDrawer.expectOpen();
    await expect(auditDrawer.receiptLink).toBeVisible();
    await expect(auditDrawer.modal).toContainText(paymentRef);
    await auditDrawer.expectActionsPresent(['CREATED', 'SUBMITTED', 'APPROVED', 'PAID']);
    await auditDrawer.close();
  });

  test('Employee filters requests by status and category', async ({
    employeePage,
    requestsApi,
    employeeToken,
  }) => {
    const mealTitle = uniqueTag('Filter Client Lunch');
    const createRes = await requestsApi.createRequest(employeeToken, {
      title: mealTitle,
      category: 'MEAL',
      amount_rm: 88,
      status: 'DRAFT',
    });
    expect([200, 201]).toContain(createRes.status());

    const employeeDashboard = new EmployeeDashboardPage(employeePage);
    await employeeDashboard.goto();

    await employeeDashboard.filterStatus.selectOption('DRAFT');
    await employeeDashboard.filterCategory.selectOption('MEAL');

    await expect(employeeDashboard.requestsTable).toContainText(mealTitle);
  });
});
