import { APIRequestContext, expect } from '@playwright/test';
import { ENV, RoleCredentials } from '../utils/env';

export interface LoginUser {
  id: number;
  name: string;
  email: string;
  role: 'EMPLOYEE' | 'MANAGER' | 'FINANCE';
  department_id: number;
}

export interface LoginResponse {
  access_token: string;
  token_type?: string;
  user: LoginUser;
}

export class AuthApiClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly apiURL: string = ENV.apiURL
  ) {}

  async login(credentials: RoleCredentials): Promise<LoginResponse> {
    const response = await this.request.post(`${this.apiURL}/api/auth/login`, {
      data: {
        email: credentials.email,
        password: credentials.password,
      },
    });

    expect(
      response.status(),
      `Login failed for ${credentials.email}: ${await response.text()}`
    ).toBe(200);

    const body = await response.json();
    const token: string | undefined = body.access_token ?? body.token;
    expect(token, 'Expected JWT token in /api/auth/login response').toBeTruthy();

    return {
      access_token: token!,
      token_type: body.token_type,
      user: body.user,
    };
  }

  async getMe(token?: string) {
    return this.request.get(`${this.apiURL}/api/auth/me`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  }

  async health() {
    return this.request.get(`${this.apiURL}/api/health`);
  }
}
