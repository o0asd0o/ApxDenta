import { day } from '@repo/browser/portal';
import {
  billDocumentTitle,
  BILL_TYPE_LABELS,
  formatBillMoney,
  createBillPdf,
} from '@repo/domain/billing';
import { Download } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';

import { balance, type PageProps, type Workspace } from './__helpers';

type Props = PageProps;

const Payments: React.FC<Props> = ({ data }) => {
  const { identity, bills } = data;
  const [busy, setBusy] = useState<number>();

  async function download(bill: Workspace['bills'][number]) {
    setBusy(bill.id);

    try {
      const pdf = await createBillPdf(
        {
          ...bill,
          patient: identity.firstName + ' ' + identity.lastName,
          address: identity.address,
          clinicAddress: identity.clinicAddress,
          clinicName: identity.clinic,
        },
        'Asia/Manila',
      );

      await pdf.download(billDocumentTitle(bill) + '.pdf');
    } catch {
      toast.error('Could not download your receipt. Please try again.');
    } finally {
      setBusy(undefined);
    }
  }

  return (
    <>
      <h1>Bills & receipts</h1>
      <section className="pp-card pp-hero space-y-3">
        <span className="pp-kicker">Outstanding balance</span>
        <h2>{formatBillMoney(balance(data))}</h2>
        <p>
          {balance(data) > 0
            ? 'Please settle unpaid bills at your clinic.'
            : 'No outstanding bills.'}
        </p>
      </section>
      {(['UNPAID', 'PAID'] as const).map((status) => {
        const rows = bills.filter((b) => b.status === status);

        return (
          <section key={status} className="pp-card">
            <h2>{status === 'PAID' ? 'Payment history' : 'Unpaid bills'}</h2>
            {!rows.length && (
              <p className="mt-4">
                No {status === 'PAID' ? 'payments' : 'unpaid bills'} yet.
              </p>
            )}
            {rows.map((b) => (
              <div key={b.id} className="pp-row">
                <div>
                  <strong>
                    {BILL_TYPE_LABELS[b.billType]} · #{b.id}
                  </strong>
                  <p>
                    {day(b.paidAt ?? b.createdAt)}{' '}
                    {b.methodName ? ' · ' + b.methodName : ''}
                  </p>
                  {b.items.map((i) => (
                    <p key={i.name}>
                      {i.quantity} × {i.name} · {formatBillMoney(i.amount)}
                    </p>
                  ))}
                </div>
                <div className="flex items-center flex-wrap gap-3">
                  <strong>{formatBillMoney(b.amount)}</strong>
                  {status === 'PAID' && (
                    <button
                      type="button"
                      disabled={!!busy}
                      onClick={() => void download(b)}
                      className="pp-btn secondary"
                      aria-label={'Download receipt ' + b.id}
                    >
                      <Download size={16} />
                      {busy === b.id ? 'Preparing…' : 'Receipt'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </section>
        );
      })}
    </>
  );
};

export default Payments;
