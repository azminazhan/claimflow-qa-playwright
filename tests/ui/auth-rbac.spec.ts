import { test, expect } from '../../src/fixtures/roleFixtures';
import { LoginPage } from '../../src/pages/LoginPage';
import { ENV } from '../../src/utils/env';

test.describe('UI Authentication & Role-Based Route Guards @smoke', () => {
  test('shows error message on invalid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(ENV.users.employee.email, 'WrongPassword999!');

    await expect(loginPage.errorAlert).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test('unauthenticated user visiting protected route is redirected to /login', async ({ page }) => {
    await page.goto('/approvals');
    await expect(page).toHaveURL(/\/login/);
  });

  test('employee is blocked from accessing /approvals and /finance', async ({ employeePage }) => {
    await employeePage.goto('/approvals');
    await expect(employeePage.getByRole('alert')).toBeVisible();

    await employeePage.goto('/finance');
    await expect(employeePage.getByRole('alert')).toBeVisible();
  });

  test('manager sees approvals navigation and is blocked from /finance', async ({ managerPage }) => {
    await managerPage.goto('/approvals');
    await expect(managerPage.getByTestId('nav-approvals')).toBeVisible();

    await managerPage.goto('/finance');
    await expect(managerPage.getByRole('alert')).toBeVisible();
  });

  test('finance accesses /finance and logs out cleanly to /login', async ({ financePage }) => {
    await financePage.goto('/finance');
    await expect(financePage.getByTestId('finance-requests-table')).toBeVisible();

    await financePage.getByTestId('logout-button').click();
    await expect(financePage).toHaveURL(/\/login/);
  });
});
