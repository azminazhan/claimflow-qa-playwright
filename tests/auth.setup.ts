import { test as setup, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { AUTH_FILES } from '../playwright.config';
import { LoginPage } from '../src/pages/LoginPage';
import { ENV } from '../src/utils/env';

async function authenticateAndSave(
  page: import('@playwright/test').Page,
  email: string,
  password: string,
  expectedPathPattern: RegExp,
  storagePath: string
) {
  fs.mkdirSync(path.dirname(storagePath), { recursive: true });

  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(email, password);

  await expect(page).toHaveURL(expectedPathPattern);
  await page.context().storageState({ path: storagePath });
}

setup('authenticate as employee', async ({ page }) => {
  await authenticateAndSave(
    page,
    ENV.users.employee.email,
    ENV.users.employee.password,
    /\/dashboard/,
    AUTH_FILES.employee
  );
});

setup('authenticate as manager', async ({ page }) => {
  await authenticateAndSave(
    page,
    ENV.users.manager.email,
    ENV.users.manager.password,
    /\/approvals/,
    AUTH_FILES.manager
  );
});

setup('authenticate as finance', async ({ page }) => {
  await authenticateAndSave(
    page,
    ENV.users.finance.email,
    ENV.users.finance.password,
    /\/finance/,
    AUTH_FILES.finance
  );
});
