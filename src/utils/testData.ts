import path from 'path';

export type ExpenseCategory = 'TRAVEL' | 'EQUIPMENT' | 'SOFTWARE' | 'MEAL';
export type ExpenseStatus = 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'PAID';

export function uniqueTag(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `${prefix} [${Date.now()}-${rand}]`;
}

export function buildExpensePayload(overrides?: {
  title?: string;
  category?: ExpenseCategory;
  amount_rm?: number;
  status?: 'DRAFT' | 'PENDING';
}) {
  return {
    title: overrides?.title ?? uniqueTag('QA Expense'),
    category: overrides?.category ?? ('SOFTWARE' as ExpenseCategory),
    amount_rm: overrides?.amount_rm ?? 185.5,
    status: overrides?.status ?? ('DRAFT' as const),
  };
}

export const SAMPLE_FILES = {
  validPdf: path.resolve(__dirname, '../../test-data/files/valid-receipt.pdf'),
  validPng: path.resolve(__dirname, '../../test-data/files/valid-receipt.png'),
  invalidExe: path.resolve(__dirname, '../../test-data/files/invalid-script.exe'),
} as const;
