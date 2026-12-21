import type { PaymentGatewayAdapter, PaymentGatewayDescriptor } from './types';

export class PaymentGatewayRegistry {
  private readonly adapters = new Map<string, PaymentGatewayAdapter>();

  constructor(initialAdapters: readonly PaymentGatewayAdapter[] = []) {
    for (const adapter of initialAdapters) {
      this.register(adapter);
    }
  }

  register(adapter: PaymentGatewayAdapter): void {
    const code = adapter.code.trim().toLowerCase();

    if (!code) {
      throw new Error('Payment gateway adapter code cannot be empty.');
    }

    if (this.adapters.has(code)) {
      throw new Error(
        `Payment gateway adapter "${code}" is already registered.`,
      );
    }

    this.adapters.set(code, adapter);
  }

  get(code: string): PaymentGatewayAdapter | undefined {
    return this.adapters.get(code.trim().toLowerCase());
  }

  has(code: string): boolean {
    return this.adapters.has(code.trim().toLowerCase());
  }

  list(): PaymentGatewayDescriptor[] {
    return Array.from(this.adapters.values()).map(
      ({ code, displayName, supportedCurrencies }) => ({
        code,
        displayName,
        supportedCurrencies: [...supportedCurrencies],
      }),
    );
  }
}

export const paymentGatewayRegistry = new PaymentGatewayRegistry();
