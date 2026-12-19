import { transferAssetSchema } from '@repo/schemas';
import { Input, Label } from '@repo/ui/components';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import type { Account, TransferReview } from '../__types';
import { AccountNote } from '../components/AccountNote';
import { FormFooter } from '../components/FormFooter';
import { AccountSelect } from './AccountSelect';

type Props = {
  accounts: Account[];
  fromId?: string;
  onClose: () => void;
  onReview: (review: TransferReview) => void;
  draft?: TransferReview;
};
export function TransferForm({
  accounts,
  fromId,
  onClose,
  onReview,
  draft,
}: Props) {
  const [source, setSource] = useState(
    draft?.from.id ?? fromId ?? accounts[0]?.id,
  );
  const [target, setTarget] = useState(
    draft?.to.id ?? accounts.find((a) => a.id !== source)?.id,
  );
  const [amount, setAmount] = useState(draft?.input.amount ?? '');
  const [note, setNote] = useState(draft?.input.note ?? '');
  const [id] = useState(() => crypto.randomUUID());
  const from = accounts.find((a) => a.id === source);
  const to = accounts.find((a) => a.id === target);
  const parsed = transferAssetSchema.safeParse({
    id,
    fromAssetId: source,
    toAssetId: target,
    amount,
    note,
  });
  const error =
    !from || !to
      ? 'Choose two active accounts.'
      : !parsed.success
        ? amount && parsed.error.issues[0]?.message
        : Number(amount) > Number(from.currentAmount)
          ? 'Insufficient funds in the source account.'
          : null;
  return (
    <form
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault();
        if (parsed.success && !error && from && to)
          onReview({
            input:
              draft &&
              draft.from.id === from.id &&
              draft.to.id === to.id &&
              draft.input.amount === parsed.data.amount &&
              draft.input.note === parsed.data.note
                ? draft.input
                : parsed.data,
            from,
            to,
          });
      }}
    >
      <div className="flex-1 overflow-y-auto p-6">
        <AccountSelect
          label="Transfer from"
          value={from}
          accounts={accounts}
          onChange={(next) => {
            if (next === target) setTarget(source);
            setSource(next);
          }}
        />
        <div className="flex items-center gap-6 py-6 pl-5">
          <div
            aria-hidden="true"
            className="flex flex-col -space-y-1 text-gray-200"
          >
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <ChevronDown key={i} className="size-5" />
            ))}
          </div>
          <div className="min-w-0 flex-1">
            <Label
              htmlFor="transfer-amount"
              className="text-xs font-medium uppercase text-slate-500"
            >
              Amount
            </Label>
            <Input
              id="transfer-amount"
              inputMode="decimal"
              icon={<span>$</span>}
              placeholder="0"
              className="mt-2"
              inputClassName="rounded-lg border-gray-200 py-3"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
            {error && (
              <p role="alert" className="mt-2 text-sm text-red-600">
                {error}
              </p>
            )}
          </div>
        </div>
        <AccountSelect
          label="Transfer to"
          value={to}
          accounts={accounts.filter((a) => a.id !== source)}
          onChange={setTarget}
        />
        <div className="mt-6">
          <AccountNote value={note} onChange={setNote} />
        </div>
      </div>
      <FormFooter
        busy={false}
        disabled={!parsed.success || !!error}
        onClose={onClose}
        label="Transfer"
      />
    </form>
  );
}
