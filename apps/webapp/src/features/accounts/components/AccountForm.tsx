import {
  type AssetDetails,
  assetColors,
  assetIcons,
  createAssetSchema,
} from '@repo/schemas';
import { Input, Label } from '@repo/ui/components';
import { useState } from 'react';
import type { Account } from '../__types';
import { AccountNote } from './AccountNote';
import { AccountPicker } from './AccountPicker';
import { FormFooter } from './FormFooter';

type Props = {
  account?: Account;
  busy: boolean;
  onSave: (details: AssetDetails, amount: string) => void;
  onClose: () => void;
};
export function AccountForm({ account, busy, onSave, onClose }: Props) {
  const [name, setName] = useState(account?.name ?? '');
  const [description, setDescription] = useState(account?.description ?? '');
  const [appearance, setAppearance] = useState({
    icon: assetIcons.find((icon) => icon === account?.icon) ?? 'cash',
    color: assetColors.find((color) => color === account?.color) ?? 'mint',
  });
  const [amount, setAmount] = useState('');
  const result = createAssetSchema.safeParse({
    name,
    description,
    ...appearance,
    openingAmount: amount || '0',
  });
  const amountError =
    !result.success && result.error.flatten().fieldErrors.openingAmount?.[0];
  return (
    <form
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault();
        if (result.success && !busy) {
          const { openingAmount, ...details } = result.data;
          onSave(details, openingAmount);
        }
      }}
    >
      <fieldset
        disabled={busy}
        className="flex-1 space-y-6 overflow-y-auto p-6"
      >
        <div>
          <Label htmlFor="account-name" className="font-medium">
            Account name
          </Label>
          <div className="mt-2 flex items-center gap-4 rounded-lg border border-gray-200 p-3">
            <AccountPicker value={appearance} onChange={setAppearance} />
            <Input
              id="account-name"
              required
              maxLength={80}
              placeholder="e.g. Treatment fund"
              inputClassName="rounded-md border-gray-200"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </div>
        <AccountNote
          description
          value={description}
          onChange={setDescription}
        />
        {!account && (
          <details>
            <summary className="cursor-pointer text-sm font-medium text-primary-500">
              Opening balance{' '}
              <span className="font-normal text-slate-500">(optional)</span>
            </summary>
            <Input
              className="mt-2"
              aria-label="Opening balance"
              inputMode="decimal"
              icon={<span>$</span>}
              placeholder="0.00"
              inputClassName="rounded-md border-gray-200"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            {amountError && (
              <p role="alert" className="mt-2 text-sm text-red-600">
                {amountError}
              </p>
            )}
          </details>
        )}
      </fieldset>
      <FormFooter
        label="Save"
        onClose={onClose}
        busy={busy}
        disabled={!result.success}
      />
    </form>
  );
}
