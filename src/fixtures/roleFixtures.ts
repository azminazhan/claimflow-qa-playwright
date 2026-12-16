import { test as base, Page } from '@playwright/test';
import { AUTH_FILES } from '../../playwright.config';
import { AuthApiClient } from '../api/AuthApiClient';
import { RequestsApiClient } from '../api/RequestsApiClient';
import { ENV } from '../utils/env';

type RoleFixtures = {
  employeePage: Page;
  managerPage: Page;
  financePage: Page;
  authApi: AuthApiClient;
  requestsApi: RequestsApiClient;
  employeeToken: string;
  managerToken: string;
  financeToken: string;
};

export const test = base.extend<RoleFixtures>({
  employeePage: async ({ browser }, use) => {
    const context = await browser.newContext({
      storageState: AUTH_FILES.employee,
      baseURL: ENV.baseURL,
    });
    const page = await context.newPage();
    await use(page);
    await context.close();
  },

  managerPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      storageState: AUTH_FILES.manager,
      baseURL: ENV.baseURL,
    });
    const page = await context.newPage();
    await use(page);
    await context.close();
  },

  financePage: async ({ browser }, use) => {
    const context = await browser.newContext({
      storageState: AUTH_FILES.finance,
      baseURL: ENV.baseURL,
    });
    const page = await context.newPage();
    await use(page);
    await context.close();
  },

  authApi: async ({ request }, use) => {
    await use(new AuthApiClient(request));
  },

  requestsApi: async ({ request }, use) => {
    await use(new RequestsApiClient(request));
  },

  employeeToken: async ({ authApi }, use) => {
    const login = await authApi.login(ENV.users.employee);
    await use(login.access_token);
  },

  managerToken: async ({ authApi }, use) => {
    const login = await authApi.login(ENV.users.manager);
    await use(login.access_token);
  },

  financeToken: async ({ authApi }, use) => {
    const login = await authApi.login(ENV.users.finance);
    await use(login.access_token);
  },
});

export { expect } from '@playwright/test';
