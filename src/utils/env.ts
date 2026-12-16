export interface RoleCredentials {
  email: string;
  password: string;
}

export const ENV = {
  baseURL: process.env.BASE_URL ?? 'http://localhost:3000',
  apiURL: process.env.API_URL ?? 'http://localhost:8000',
  users: {
    employee: {
      email: process.env.EMPLOYEE_EMAIL ?? 'employee@claimflow.test',
      password: process.env.EMPLOYEE_PASSWORD ?? 'Password123!',
    },
    manager: {
      email: process.env.MANAGER_EMAIL ?? 'manager@claimflow.test',
      password: process.env.MANAGER_PASSWORD ?? 'Password123!',
    },
    finance: {
      email: process.env.FINANCE_EMAIL ?? 'finance@claimflow.test',
      password: process.env.FINANCE_PASSWORD ?? 'Password123!',
    },
  } satisfies Record<'employee' | 'manager' | 'finance', RoleCredentials>,
} as const;
