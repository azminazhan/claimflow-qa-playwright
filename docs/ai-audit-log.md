# AI-Assisted QA Audit Log

> *AI writes the first draft. QA engineers remain responsible for test reliability, coverage depth, and signal quality.*

Use this log to record real flaws caught while using AI coding assistants (GitHub Copilot, Claude Code, Antigravity, or Playwright MCP) to draft or refactor tests in this repository. Replace or append entries with your own real observations as you expand the suite.

## Entry Template

### [YYYY-MM-DD] Issue Title
- **AI Tool Used:** (e.g., GitHub Copilot / Antigravity / Playwright MCP)
- **What AI Generated:** Brief snippet or behavior the AI suggested.
- **Why It Was Wrong / Risky:** (e.g., hardcoded `waitForTimeout(3000)`, brittle CSS selector `.bg-blue-500`, mutating shared seeded records, missing negative `403`/`409` assertions).
- **How I Fixed It:** Exact engineering fix applied (e.g., replaced with `expect(locator).toHaveAttribute(...)`, switched to API data seeding with unique titles).
- **Takeaway:** One-line rule for future reviews.

---

## Entries

### Entry #1 — [2026-12-16] Asserting Inline Status Badge in a Pending-Filtered Queue
- **AI Tool Used:** Antigravity / AI Test Draft
- **What AI Generated:** After clicking Approve or submitting a Rejection on `/approvals`, the AI asserted `expect(statusBadge(id)).toHaveAttribute('data-status', 'APPROVED' | 'REJECTED')` in `src/pages/ManagerApprovalsPage.ts` and `tests/ui/manager-budget-and-reject.spec.ts`.
- **Why It Was Wrong / Risky:** The Manager Approval Queue (`/approvals`) defaults to filtering by `PENDING` status. Approving or rejecting a request transitions it out of `PENDING` and immediately removes the row from the queue, causing all 3 Manager UI tests to time out with `element(s) not found`.
- **How I Fixed It:**
  1. Updated `ManagerApprovalsPage.approveRequest(requestId)` to wait for `PATCH /api/requests/${requestId}/approve` to return HTTP `200`, then assert `approve-request-${requestId}` is hidden.
  2. Updated `tests/ui/manager-budget-and-reject.spec.ts` to wait for `PATCH /api/requests/${id}/reject` to return HTTP `200`, assert `reject-modal` and `reject-request-${id}` are hidden, and verify persistence via `requestsApi.getRequestById(employeeToken, id)` (`status === 'REJECTED'` and matching `rejection_reason`).
- **Takeaway:** For filtered queues where actions remove the acted-upon row, assert the HTTP response + row removal in the UI and verify the persisted target state via API (or after changing the filter) rather than assuming the row remains inline.

---

## Starter Checklist of AI Patterns to Audit During Practice
1. **Hardcoded Sleeps (`page.waitForTimeout`)**: Replace with web-first assertions (`await expect(locator).toBeVisible()`).
2. **UI Login in `beforeEach`**: Replace with `auth.setup.ts` + `storageState` fixtures so suites stay fast.
3. **Mutating Fixed Seed Records**: Never hardcode request ID `1` or `2` in destructive tests—create isolated test data via `RequestsApiClient`.
4. **Happy-Path Tunnel Vision**: Verify AI didn't skip `401`, `403`, `409`, `422`, and whitespace-only form validations.
