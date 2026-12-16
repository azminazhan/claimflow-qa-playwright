import { APIRequestContext } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { ENV } from '../utils/env';
import { ExpenseCategory } from '../utils/testData';

export interface CreateRequestInput {
  title: string;
  category: ExpenseCategory | string;
  amount_rm: number;
  status?: 'DRAFT' | 'PENDING' | string;
  receiptPath?: string;
}

export class RequestsApiClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly apiURL: string = ENV.apiURL
  ) {}

  private authHeaders(token?: string): Record<string, string> {
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  async createRequest(token: string | undefined, input: CreateRequestInput) {
    const multipart: Record<
      string,
      string | number | boolean | { name: string; mimeType: string; buffer: Buffer }
    > = {
      title: input.title,
      category: input.category,
      amount_rm: String(input.amount_rm),
    };

    if (input.status !== undefined) {
      multipart.status = input.status;
    }

    if (input.receiptPath) {
      const ext = path.extname(input.receiptPath).toLowerCase();
      const mimeMap: Record<string, string> = {
        '.pdf': 'application/pdf',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.exe': 'application/octet-stream',
      };
      multipart.receipt = {
        name: path.basename(input.receiptPath),
        mimeType: mimeMap[ext] ?? 'application/octet-stream',
        buffer: fs.readFileSync(input.receiptPath),
      };
    }

    return this.request.post(`${this.apiURL}/api/requests`, {
      headers: this.authHeaders(token),
      multipart,
    });
  }

  async listRequests(
    token?: string,
    filters?: { status?: string; category?: string }
  ) {
    const params: Record<string, string> = {};
    if (filters?.status) params.status = filters.status;
    if (filters?.category) params.category = filters.category;

    return this.request.get(`${this.apiURL}/api/requests`, {
      headers: this.authHeaders(token),
      params,
    });
  }

  async getRequestById(token: string | undefined, id: number) {
    return this.request.get(`${this.apiURL}/api/requests/${id}`, {
      headers: this.authHeaders(token),
    });
  }

  async submitRequest(token: string | undefined, id: number) {
    return this.request.patch(`${this.apiURL}/api/requests/${id}/submit`, {
      headers: this.authHeaders(token),
    });
  }

  async approveRequest(token: string | undefined, id: number) {
    return this.request.patch(`${this.apiURL}/api/requests/${id}/approve`, {
      headers: this.authHeaders(token),
    });
  }

  async rejectRequest(
    token: string | undefined,
    id: number,
    rejectionReason: string
  ) {
    return this.request.patch(`${this.apiURL}/api/requests/${id}/reject`, {
      headers: this.authHeaders(token),
      data: { rejection_reason: rejectionReason },
    });
  }

  async payRequest(
    token: string | undefined,
    id: number,
    paymentRef: string
  ) {
    return this.request.patch(`${this.apiURL}/api/requests/${id}/pay`, {
      headers: this.authHeaders(token),
      data: { payment_ref: paymentRef },
    });
  }

  async getAnalyticsSummary(token?: string) {
    return this.request.get(`${this.apiURL}/api/analytics/summary`, {
      headers: this.authHeaders(token),
    });
  }
}
