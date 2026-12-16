import { test, expect } from '../../src/fixtures/roleFixtures';
import { buildExpensePayload } from '../../src/utils/testData';

test.describe('API Authentication & RBAC Security @api @smoke', () => {
  test('health endpoint responds 200 OK', async ({ authApi }) => {
    const res = await authApi.health();
    expect(res.status()).toBe(200);
  });

  test('unauthenticated requests return 401', async ({ authApi, requestsApi }) => {
    const meRes = await authApi.getMe();
    expect(meRes.status()).toBe(401);

    const listRes = await requestsApi.listRequests();
    expect(listRes.status()).toBe(401);

    const analyticsRes = await requestsApi.getAnalyticsSummary();
    expect(analyticsRes.status()).toBe(401);
  });

  test('employee is blocked (403) from analytics, manager actions, and finance payout', async ({
    requestsApi,
    employeeToken,
  }) => {
    const analyticsRes = await requestsApi.getAnalyticsSummary(employeeToken);
    expect(analyticsRes.status()).toBe(403);

    const createdRes = await requestsApi.createRequest(
      employeeToken,
      buildExpensePayload({ status: 'PENDING', amount_rm: 120 })
    );
    expect([200, 201]).toContain(createdRes.status());
    const created = await createdRes.json();

    const selfApproveRes = await requestsApi.approveRequest(employeeToken, created.id);
    expect(selfApproveRes.status()).toBe(403);

    const selfRejectRes = await requestsApi.rejectRequest(
      employeeToken,
      created.id,
      'Unauthorized attempt'
    );
    expect(selfRejectRes.status()).toBe(403);

    const selfPayRes = await requestsApi.payRequest(employeeToken, created.id, 'PAY-BAD-001');
    expect(selfPayRes.status()).toBe(403);
  });

  test('manager and finance cannot create employee expense requests (403)', async ({
    requestsApi,
    managerToken,
    financeToken,
  }) => {
    const payload = buildExpensePayload({ status: 'DRAFT', amount_rm: 95 });

    const managerCreate = await requestsApi.createRequest(managerToken, payload);
    expect(managerCreate.status()).toBe(403);

    const financeCreate = await requestsApi.createRequest(financeToken, payload);
    expect(financeCreate.status()).toBe(403);
  });

  test('manager cannot mark approved requests as paid and finance cannot approve (403)', async ({
    requestsApi,
    employeeToken,
    managerToken,
    financeToken,
  }) => {
    const createdRes = await requestsApi.createRequest(
      employeeToken,
      buildExpensePayload({ status: 'PENDING', amount_rm: 140 })
    );
    expect([200, 201]).toContain(createdRes.status());
    const { id } = await createdRes.json();

    const financeApprove = await requestsApi.approveRequest(financeToken, id);
    expect(financeApprove.status()).toBe(403);

    const managerApprove = await requestsApi.approveRequest(managerToken, id);
    expect(managerApprove.status()).toBe(200);

    const managerPay = await requestsApi.payRequest(managerToken, id, 'PAY-MGR-403');
    expect(managerPay.status()).toBe(403);
  });
});
