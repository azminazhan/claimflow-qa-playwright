import { test, expect } from '../../src/fixtures/roleFixtures';
import { buildExpensePayload, SAMPLE_FILES, uniqueTag } from '../../src/utils/testData';

test.describe('API State Machine, Validation & Audit Trail @api @regression', () => {
  test('full happy path: DRAFT -> PENDING -> APPROVED -> PAID with audit trail', async ({
    requestsApi,
    employeeToken,
    managerToken,
    financeToken,
  }) => {
    const payload = buildExpensePayload({
      title: uniqueTag('API Lifecycle Software'),
      category: 'SOFTWARE',
      amount_rm: 210,
      status: 'DRAFT',
    });

    // 1. Create DRAFT with valid PDF receipt
    const createRes = await requestsApi.createRequest(employeeToken, {
      ...payload,
      receiptPath: SAMPLE_FILES.validPdf,
    });
    expect([200, 201]).toContain(createRes.status());
    const created = await createRes.json();
    expect(created.status).toBe('DRAFT');
    expect(created.receipt_url).toBeTruthy();

    // 2. Submit DRAFT -> PENDING
    const submitRes = await requestsApi.submitRequest(employeeToken, created.id);
    expect(submitRes.status()).toBe(200);
    expect((await submitRes.json()).status).toBe('PENDING');

    // 3. Manager approves PENDING -> APPROVED
    const approveRes = await requestsApi.approveRequest(managerToken, created.id);
    expect(approveRes.status()).toBe(200);
    const approveBody = await approveRes.json();
    expect(typeof approveBody.budget_warning).toBe('boolean');

    // 4. Finance marks APPROVED -> PAID
    const paymentRef = `FT-${Date.now()}`;
    const payRes = await requestsApi.payRequest(financeToken, created.id, paymentRef);
    expect(payRes.status()).toBe(200);
    const paid = await payRes.json();
    expect(paid.status).toBe('PAID');
    expect(paid.payment_ref).toBe(paymentRef);

    // 5. Audit log contains all lifecycle actions in order
    const detailRes = await requestsApi.getRequestById(financeToken, created.id);
    expect(detailRes.status()).toBe(200);
    const detail = await detailRes.json();
    const actions = (detail.audit_logs as Array<{ action: string }>).map((a) => a.action);
    expect(actions).toEqual(expect.arrayContaining(['CREATED', 'SUBMITTED', 'APPROVED', 'PAID']));
  });

  test('blocks invalid state transitions with 409 Conflict', async ({
    requestsApi,
    employeeToken,
    managerToken,
    financeToken,
  }) => {
    // Create a DRAFT request
    const draftRes = await requestsApi.createRequest(
      employeeToken,
      buildExpensePayload({ status: 'DRAFT', amount_rm: 75 })
    );
    expect([200, 201]).toContain(draftRes.status());
    const { id } = await draftRes.json();

    // Manager cannot approve a DRAFT
    const approveDraft = await requestsApi.approveRequest(managerToken, id);
    expect(approveDraft.status()).toBe(409);

    // Submit to PENDING
    expect((await requestsApi.submitRequest(employeeToken, id)).status()).toBe(200);

    // Finance cannot pay a PENDING request (skipping manager approval)
    const payPending = await requestsApi.payRequest(financeToken, id, 'SKIP-APPROVAL-01');
    expect(payPending.status()).toBe(409);

    // Manager rejects PENDING -> REJECTED
    const rejectRes = await requestsApi.rejectRequest(
      managerToken,
      id,
      'Missing manager pre-approval'
    );
    expect(rejectRes.status()).toBe(200);

    // Cannot approve or pay a REJECTED request
    expect((await requestsApi.approveRequest(managerToken, id)).status()).toBe(409);
    expect((await requestsApi.payRequest(financeToken, id, 'PAY-REJECTED')).status()).toBe(409);
  });

  test('validates boundary inputs: amount <= 0 (422), bad file ext (400), empty reject/pay notes (400)', async ({
    requestsApi,
    employeeToken,
    managerToken,
    financeToken,
  }) => {
    // Negative and zero amounts rejected with 422
    const zeroAmount = await requestsApi.createRequest(
      employeeToken,
      buildExpensePayload({ amount_rm: 0 })
    );
    expect(zeroAmount.status()).toBe(422);

    const negativeAmount = await requestsApi.createRequest(
      employeeToken,
      buildExpensePayload({ amount_rm: -50 })
    );
    expect(negativeAmount.status()).toBe(422);

    // Disallowed .exe receipt rejected with 400
    const badFileRes = await requestsApi.createRequest(employeeToken, {
      ...buildExpensePayload({ amount_rm: 80 }),
      receiptPath: SAMPLE_FILES.invalidExe,
    });
    expect(badFileRes.status()).toBe(400);

    // Create valid PENDING request for empty rejection/payment checks
    const validRes = await requestsApi.createRequest(
      employeeToken,
      buildExpensePayload({ status: 'PENDING', amount_rm: 60 })
    );
    expect([200, 201]).toContain(validRes.status());
    const { id } = await validRes.json();

    // Empty / whitespace rejection reason -> 400
    const emptyReject = await requestsApi.rejectRequest(managerToken, id, '   ');
    expect([400, 422]).toContain(emptyReject.status());

    // Approve, then attempt empty payment ref -> 400
    expect((await requestsApi.approveRequest(managerToken, id)).status()).toBe(200);
    const emptyPay = await requestsApi.payRequest(financeToken, id, '   ');
    expect([400, 422]).toContain(emptyPay.status());
  });

  test('returns 404 for non-existent request ID', async ({ requestsApi, managerToken }) => {
    const res = await requestsApi.getRequestById(managerToken, 999_999);
    expect(res.status()).toBe(404);
  });
});
