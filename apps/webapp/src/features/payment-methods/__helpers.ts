export const UNLINKED_ACCOUNT_VALUE = '__unlinked__';

export function formatPhpAmount(amount: number) {
  const hasCents = Math.abs(amount % 1) > 1e-6;

  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function toFormAssetId(assetId: string | null | undefined): string {
  return assetId ?? UNLINKED_ACCOUNT_VALUE;
}

export function fromFormAssetId(value: string): string | null {
  return value === UNLINKED_ACCOUNT_VALUE || !value ? null : value;
}
