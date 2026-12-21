import { z } from 'zod';

export type PaymentGatewayConfigValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | readonly PaymentGatewayConfigValue[]
  | { readonly [key: string]: PaymentGatewayConfigValue };

export const paymentGatewayConfigValueSchema: z.ZodType<PaymentGatewayConfigValue> =
  z.lazy(() =>
    z.union([
      z.string(),
      z.number(),
      z.boolean(),
      z.null(),
      z.array(paymentGatewayConfigValueSchema),
      z.record(z.string(), paymentGatewayConfigValueSchema),
    ]),
  );

export const paymentGatewayConfigSchema = z.record(
  z.string(),
  paymentGatewayConfigValueSchema,
);

export type PaymentGatewayConfig = Record<string, PaymentGatewayConfigValue>;

export type PaymentGatewayContext = {
  organizationId: string;
  currency: string;
  config: PaymentGatewayConfig;
};

export type CreatePaymentIntentInput = {
  referenceId: string;
  amount: string;
  currency: string;
  description?: string;
  successRedirectUrl?: string;
  failureRedirectUrl?: string;
};

export type PaymentIntentResult = {
  externalId: string;
  checkoutUrl: string;
  status: 'PENDING' | 'PAID' | 'EXPIRED' | 'FAILED';
  expiresAt?: Date;
};

export type WebhookVerificationResult =
  | { valid: false; reason: string }
  | {
      valid: true;
      externalId: string;
      referenceId?: string;
      status: 'PAID' | 'EXPIRED' | 'FAILED';
      rawPayload: unknown;
    };

export interface PaymentGatewayAdapter {
  readonly code: string;
  readonly displayName: string;
  readonly supportedCurrencies: readonly string[];
  validateConfig(raw: PaymentGatewayConfigValue): PaymentGatewayConfig;
  testConnection(
    ctx: PaymentGatewayContext,
  ): Promise<{ ok: boolean; message?: string }>;
  createPaymentIntent(
    ctx: PaymentGatewayContext,
    input: CreatePaymentIntentInput,
  ): Promise<PaymentIntentResult>;
  verifyWebhook(
    ctx: PaymentGatewayContext,
    request: {
      headers: Record<string, string | undefined>;
      rawBody: string;
    },
  ): Promise<WebhookVerificationResult>;
}

export type PaymentGatewayDescriptor = Pick<
  PaymentGatewayAdapter,
  'code' | 'displayName' | 'supportedCurrencies'
>;
