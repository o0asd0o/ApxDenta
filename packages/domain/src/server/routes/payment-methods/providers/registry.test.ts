import { describe, expect, it } from 'vitest';

import { PaymentGatewayRegistry } from './registry';
import type { PaymentGatewayAdapter } from './types';
import { paymentGatewayConfigSchema } from './types';

const createStubAdapter = (code: string): PaymentGatewayAdapter => ({
  code,
  displayName: code.toUpperCase(),
  supportedCurrencies: ['PHP'],
  validateConfig: (raw) => {
    const parsed = paymentGatewayConfigSchema.safeParse(raw);

    return parsed.success ? { ...parsed.data } : {};
  },
  testConnection: async () => ({ ok: true }),
  createPaymentIntent: async (_ctx, input) => ({
    externalId: `ext_${input.referenceId}`,
    checkoutUrl: `https://example.invalid/pay/${input.referenceId}`,
    status: 'PENDING',
  }),
  verifyWebhook: async () => ({ valid: false, reason: 'stub' }),
});

describe('PaymentGatewayRegistry', () => {
  it('registers, looks up case-insensitively, and lists gateway descriptors', () => {
    const registry = new PaymentGatewayRegistry([createStubAdapter('xendit')]);

    expect(registry.has('XENDIT')).toBe(true);
    expect(registry.get(' xendit ')?.displayName).toBe('XENDIT');
    expect(registry.list()).toEqual([
      {
        code: 'xendit',
        displayName: 'XENDIT',
        supportedCurrencies: ['PHP'],
      },
    ]);
  });

  it('rejects duplicate or empty adapter codes', () => {
    const registry = new PaymentGatewayRegistry([createStubAdapter('xendit')]);

    expect(() => registry.register(createStubAdapter('XENDIT'))).toThrow(
      /already registered/i,
    );
    expect(() => registry.register(createStubAdapter('   '))).toThrow(
      /cannot be empty/i,
    );
  });
});
