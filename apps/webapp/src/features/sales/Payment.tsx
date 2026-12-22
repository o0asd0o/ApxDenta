import { terminalPayment, type PayBillInput } from '@repo/schemas';
import { Button } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import { Banknote, CreditCard, Landmark, ChevronRight } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

import { useTRPC } from '@/lib/trpc';

import { money } from '../accounts/__helpers';
import { field } from './__helpers';
import type { Bill } from './__types';
import CashAmount from './CashAmount';

type Props = {
  bill: Bill;
  busy: boolean;
  submit: (input: PayBillInput) => void;
};

const Payment: React.FC<Props> = ({ bill, busy, submit }) => {
  const trpc = useTRPC();

  const methods = useQuery(
    trpc.paymentMethods.getAllPaymentMethods.queryOptions({}),
  );

  const [id, setId] = useState('');
  const [account, setAccount] = useState(bill.assetId);
  const [note, setNote] = useState('');
  const [amount, setAmount] = useState(bill.amount);
  const [all, setAll] = useState(false);
  const data = methods.data?.data;

  if (!data)
    return (
      <p>
        {methods.error
          ? 'Could not load payment methods.'
          : 'Loading payment methods…'}
      </p>
    );

  const options = [
    data.cash,
    terminalPayment,
    ...data.bankAccounts.filter((item) => item.isActive),
  ];

  const method = options.find((item) => item.id === id);
  const assetId = method?.assetId ?? account;
  const available = data.availableAccounts.some((item) => item.id === assetId);
  const tendered = method?.kind === 'CASH' ? amount : bill.amount;

  const change =
    Math.round(Number(tendered) * 100) - Math.round(Number(bill.amount) * 100);

  return (
    <fieldset className="min-w-0 space-y-4" disabled={busy}>
      <label className="block">
        Receiving account
        <select
          className={field}
          disabled={!!method?.assetId}
          value={available ? assetId : ''}
          onChange={(event) => setAccount(event.target.value)}
        >
          <option value="">Select account</option>
          {data.availableAccounts.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        Payment note (optional)
        <textarea
          maxLength={200}
          className={field}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </label>
      <div className="space-y-2 rounded-xl border border-indigo-200 bg-slate-50 p-3">
        <p className="text-xs font-medium uppercase text-slate-600">
          Payment method
        </p>
        {!method ? (
          <>
            {options.slice(0, all ? options.length : 2).map((item) => (
              <button
                type="button"
                key={item.id}
                disabled={!!item.assetId && !item.linkedAccount?.isActive}
                className="flex w-full cursor-pointer items-center gap-2 rounded-md border bg-white p-3 text-left disabled:opacity-60"
                onClick={() => setId(item.id)}
              >
                {item.kind === 'CASH' ? (
                  <Banknote size={17} />
                ) : item.kind === 'CREDIT_CARD' ? (
                  <CreditCard size={17} />
                ) : (
                  <Landmark size={17} />
                )}
                {item.name}
                {item.assetId && !item.linkedAccount?.isActive
                  ? ' · Inactive account'
                  : ''}
                <ChevronRight size={16} className="ml-auto" />
              </button>
            ))}
            {options.length > 2 && (
              <button
                type="button"
                className="text-primary"
                onClick={() => setAll(!all)}
              >
                {all ? 'Show less' : 'Show more'}
              </button>
            )}
          </>
        ) : (
          <>
            <button
              className="float-right text-primary"
              type="button"
              onClick={() => setId('')}
            >
              Change
            </button>
            <strong>{method.name}</strong>
            {method.kind === 'CASH' ? (
              <CashAmount
                amount={amount}
                setAmount={setAmount}
                presets={method.cashPresets}
                due={bill.amount}
                change={change}
              />
            ) : method.kind === 'CREDIT_CARD' ? (
              <p>
                Confirm only after your card terminal approves the full amount.
              </p>
            ) : (
              <div className="space-y-1 wrap-anywhere">
                <p>
                  {method.bankName} · {method.accountName}
                </p>
                <p>{method.accountNumber}</p>
                <p>{method.instructions}</p>
                {method.image && (
                  <img
                    className="mx-auto max-h-48"
                    src={method.image.url}
                    alt={method.image.name}
                  />
                )}
              </div>
            )}
            <Button
              className="w-full"
              variant="primary"
              disabled={
                !available ||
                change < 0 ||
                !/^\d{1,12}(\.\d{1,2})?$/.test(tendered)
              }
              onClick={() =>
                submit({
                  billId: bill.id,
                  assetId,
                  tendered,
                  note,
                  methodId: id,
                })
              }
            >
              {method.kind === 'CASH'
                ? 'Pay'
                : method.kind === 'CREDIT_CARD'
                  ? 'Record approved payment'
                  : 'Confirm transfer received'}{' '}
              · {money(bill.amount, true)}
            </Button>
          </>
        )}
      </div>
    </fieldset>
  );
};

export default Payment;
