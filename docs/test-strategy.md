# ClaimFlow QA Test Strategy

## 1. Objective & Risk-Based Approach
Rather than automating every visual element at the UI layer, this suite follows the **Test Pyramid** and **ISTQB risk-based testing** principles—focusing automation on high-business-impact risks in an internal financial approval system:

| Risk Area | Layer | Rationale |
| :--- | :--- | :--- |
| **Role-Based Access Control (RBAC)** | API + UI | Unauthorized approvals or payouts are critical financial/security defects. Verified directly at the REST API (`401`/`403`) and via UI route guards. |
| **Approval State Machine** | API + UI | Skipping steps (`PENDING -> PAID`) or approving `DRAFT`/`REJECTED` requests breaks financial compliance. Enforced via `409 Conflict` API checks and E2E UI verification. |
| **Input & File Validation** | API | Boundary checks (`amount_rm <= 0`, `.exe` upload rejection, blank rejection reasons/payment references) execute in milliseconds at the API layer without flaky browser overhead. |
| **Multi-Role Lifecycle & Audit Trail** | UI + API Hybrid | Seeded data via API + browser verification across Employee, Manager, and Finance roles ensures full workflow integrity, receipt links, budget warnings, and immutable audit logs. |

## 2. Architecture & Maintainability Choices
- **One-Time Auth (`storageState`):** `tests/auth.setup.ts` authenticates Employee, Manager, and Finance once and reuses session state via custom Playwright fixtures (`roleFixtures.ts`), eliminating redundant login flows.
- **Data Isolation:** Every test generates uniquely tagged claims (`uniqueTag()`) via API helpers instead of mutating shared seeded records, allowing parallel execution and repeatable local/CI runs.
- **Resilient Locators:** Uses `data-testid` attributes and semantic ARIA/label queries (`getByRole`, `getByLabel`) rather than brittle CSS classes or XPath.
- **Debugging Artifacts:** Configured with `trace: 'on-first-retry'`, `screenshot: 'only-on-failure'`, and `video: 'retain-on-failure'` for fast root-cause analysis (RCA).

## 3. Execution Tags
- `@smoke`: Critical auth, RBAC, health, and end-to-end happy path (fast PR gate).
- `@api`: FastAPI contract, authorization (`401`/`403`), conflict (`409`), and validation (`400`/`422`) suite.
- `@regression`: Budget overflow warnings, rejection validation, filtering, and finance payout/analytics flows.
