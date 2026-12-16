# ClaimFlow — Playwright (TypeScript) QA Automation Suite

[![Playwright Tests](https://github.com/<YOUR_GITHUB_USERNAME>/claimflow-qa-playwright/actions/workflows/playwright.yml/badge.svg)](https://github.com/<YOUR_GITHUB_USERNAME>/claimflow-qa-playwright/actions/workflows/playwright.yml)

End-to-end **UI + REST API** test automation framework for **ClaimFlow** (Internal Expense & Procurement Approval Portal), built with **Playwright + TypeScript**, **Page Object Model**, **multi-role `storageState` fixtures**, and **GitHub Actions CI/CD** with automated HTML report publishing.

- **Live HTML Test Report (GitHub Pages):** `https://<YOUR_GITHUB_USERNAME>.github.io/claimflow-qa-playwright/` *(update after enabling GitHub Pages)*
- **Application Under Test Repo:** `https://github.com/<YOUR_GITHUB_USERNAME>/claimflow`
- **Documentation:** [Test Strategy](docs/test-strategy.md) | [AI Audit Log](docs/ai-audit-log.md)

## Architecture

```text
claimflow-qa-playwright/
├── .github/workflows/playwright.yml   # CI pipeline + GitHub Pages report deploy
├── docs/
│   ├── test-strategy.md               # Risk-based test plan (UI vs API split)
│   └── ai-audit-log.md                # Log of AI-generated test flaws caught & fixed
├── src/
│   ├── api/                           # Typed FastAPI clients (Auth + Requests)
│   ├── fixtures/                      # Custom multi-role storageState & token fixtures
│   ├── pages/                         # Page Object Model classes
│   └── utils/                         # Environment config & isolated test data builders
├── test-data/files/                   # Valid PDF/PNG receipts + invalid .exe fixture
├── tests/
│   ├── auth.setup.ts                  # One-time login for Employee, Manager, Finance
│   ├── api/                           # RBAC (401/403), state machine (409), validation (400/422)
│   └── ui/                            # Full lifecycle, budget warning, reject/pay modals
└── playwright.config.ts
```

## Quick Start (Against Local ClaimFlow)

### 1. Start ClaimFlow Locally
Make sure your ClaimFlow backend (`http://localhost:8000`) and frontend (`http://localhost:3000`) are running and seeded (`python seed.py --reset`).

### 2. Install Dependencies & Browsers
```bash
npm install
npx playwright install chromium
```

### 3. Configure Environment
Copy `.env.example` to `.env` (defaults already point to `http://localhost:3000` and `http://localhost:8000` with the seeded demo accounts):
```bash
cp .env.example .env
```

### 4. Run Tests
```bash
# Run full UI + API suite
npm test

# Run API tests only (fast)
npm run test:api

# Run smoke suite only
npm run test:smoke

# Run UI tests in visible browser
npm run test:headed

# Open interactive HTML report
npm run report
```

## Running in GitHub Actions (Once ClaimFlow Is Deployed Live)
1. Push this repo to GitHub.
2. Add repository secrets under **Settings → Secrets and variables → Actions**:
   `BASE_URL`, `API_URL`, `EMPLOYEE_EMAIL`, `EMPLOYEE_PASSWORD`, `MANAGER_EMAIL`, `MANAGER_PASSWORD`, `FINANCE_EMAIL`, `FINANCE_PASSWORD`.
3. Enable **Settings → Pages → Source: GitHub Actions** so every push to `main` publishes the latest interactive Playwright HTML report automatically.
