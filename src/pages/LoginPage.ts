import { expect, Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly errorAlert: Locator;
  readonly demoPanel: Locator;
  readonly demoFillEmployee: Locator;
  readonly demoFillManager: Locator;
  readonly demoFillFinance: Locator;

  constructor(private readonly page: Page) {
    this.emailInput = page.getByTestId('login-email');
    this.passwordInput = page.getByTestId('login-password');
    this.submitButton = page.getByTestId('login-submit');
    this.errorAlert = page.getByTestId('login-error');
    this.demoPanel = page.getByTestId('demo-credentials');
    this.demoFillEmployee = page.getByTestId('demo-fill-employee');
    this.demoFillManager = page.getByTestId('demo-fill-manager');
    this.demoFillFinance = page.getByTestId('demo-fill-finance');
  }

  async goto() {
    await this.page.goto('/login');
    await expect(this.emailInput).toBeVisible();
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }
}
