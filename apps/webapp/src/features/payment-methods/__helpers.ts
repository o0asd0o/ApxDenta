import type { SelectFieldOption } from '@/components/SelectField';
import type { AvailableClinicAccount, LinkedClinicAccount } from './__types';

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

export function buildClinicAccountOptions(
  availableAccounts: readonly AvailableClinicAccount[],
  currentLinked?: LinkedClinicAccount | null,
): SelectFieldOption[] {
  const options: SelectFieldOption[] = [
    {
      value: UNLINKED_ACCOUNT_VALUE,
      label: 'None (choose at billing)',
    },
  ];

  const seen = new Set<string>();

  if (currentLinked && !currentLinked.isActive) {
    seen.add(currentLinked.id);
    options.push({
      value: currentLinked.id,
      label: `${currentLinked.name} (Inactive)`,
    });
  }

  for (const account of availableAccounts) {
    if (seen.has(account.id)) continue;
    seen.add(account.id);
    options.push({
      value: account.id,
      label: account.name,
    });
  }

  return options;
}

export function toFormAssetId(assetId: string | null | undefined): string {
  return assetId ?? UNLINKED_ACCOUNT_VALUE;
}

export function fromFormAssetId(value: string): string | null {
  return value === UNLINKED_ACCOUNT_VALUE || !value ? null : value;
}
