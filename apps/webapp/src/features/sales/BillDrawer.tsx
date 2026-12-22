import { Button } from '@repo/ui/components';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import {
  CircleCheck,
  Download,
  MessageSquareText,
  Printer,
} from 'lucide-react';
import type React from 'react';
import { useState } from 'react';
import { toast } from 'sonner';

import DialogDrawer from '@/components/dialog/DialogDrawer';
import { useSheetDismiss } from '@/components/dialog/use-sheet-dismiss';
import { useTRPC } from '@/lib/trpc';

import { money, timestamp } from '../accounts/__helpers';
import { useRefreshSales } from './__common/queries';
import BillItems from './BillItems';
import { documentFor } from './document';
import History from './History';
import Payment from './Payment';

type Props = { fromReservation?: boolean; billId: number; close: () => void };

const BillDrawer: React.FC<Props> = ({ billId, close, fromReservation }) => {
  const { drawerProps } = useSheetDismiss(close);
  const trpc = useTRPC();
  const refresh = useRefreshSales();
  const [history, setHistory] = useState(false);
  const query = useQuery(trpc.billing.getBill.queryOptions({ billId }));
  const bill = query.data?.data;

  const pay = useMutation(
    trpc.billing.pay.mutationOptions({
      onSuccess: async () => {
        await refresh();
      },
      onError: async (error) => {
        toast.error(error.message);
        await query.refetch();
      },
    }),
  );

  const paid = bill?.status === 'PAID';

  return (
    <DialogDrawer
      {...drawerProps}
      title={
        history ? (
          <span className="max-[360px]:text-base">History &amp; comments</span>
        ) : (
          'Bill #' + billId
        )
      }
      busy={pay.isPending}
      bodyClassName="max-sm:px-4 text-sm text-[#233248]"
      headerAction={
        <button
          type="button"
          className="flex cursor-pointer items-center gap-2 rounded-md border p-2 text-xs"
          aria-label={history ? 'Back to bill' : 'History & comments'}
          onClick={() => setHistory(!history)}
        >
          {history ? (
            'Back'
          ) : (
            <>
              <MessageSquareText size={16} />
              <span className="max-sm:hidden">History & comments</span>
            </>
          )}
        </button>
      }
    >
      {query.isPending && 'Loading bill…'}
      {query.error && (
        <p role="alert">
          Could not load bill.{' '}
          <button type="button" onClick={() => query.refetch()}>
            Retry
          </button>
        </p>
      )}
      {bill && (
        <>
          <div hidden={history} className="space-y-4">
            {paid && pay.isSuccess && (
              <div role="status" className="space-y-2 py-3 text-center">
                <CircleCheck className="mx-auto size-12 text-emerald-600" />
                <h2 className="text-lg font-bold">Payment successful</h2>
                <strong className="text-2xl">{money(bill.amount, true)}</strong>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <div className="min-w-0 wrap-anywhere">
                <p className="mb-1 text-xs uppercase text-slate-500">Bill to</p>
                <b>{bill.patient}</b>
                <p>{bill.address}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="mb-1 text-xs uppercase text-slate-500">
                  Bill date
                </p>
                {bill.createdAt.toLocaleDateString('en-GB')}
                <p className={paid ? 'text-emerald-700' : 'text-rose-700'}>
                  {paid ? 'Paid' : 'Unpaid'}
                </p>
              </div>
            </div>
            <BillItems bill={bill} />{' '}
            {paid ? (
              <div className="space-y-2 rounded-xl bg-slate-50 p-4">
                <strong>
                  {bill.methodName ?? bill.paymentType} · {bill.account}
                </strong>
                {bill.paidAt && <p>{timestamp(bill.paidAt)}</p>}
                {bill.tendered && (
                  <>
                    <p className="flex justify-between">
                      Amount received <span>{money(bill.tendered, true)}</span>
                    </p>
                    <p className="flex justify-between">
                      Change{' '}
                      <span>
                        {money(
                          Number(bill.tendered) - Number(bill.amount),
                          true,
                        )}
                      </span>
                    </p>
                  </>
                )}
              </div>
            ) : (
              bill.canUpdate && (
                <Payment bill={bill} busy={pay.isPending} submit={pay.mutate} />
              )
            )}
            <div className="flex flex-wrap gap-2 max-sm:grid max-sm:grid-cols-2 max-[360px]:grid-cols-1">
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => documentFor(bill, 'print')}
              >
                <Printer size={16} />
                Print {paid ? 'receipt' : 'bill'}
              </Button>
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => documentFor(bill, 'download')}
              >
                <Download size={16} />
                Download
              </Button>
            </div>
            {paid && fromReservation && (
              <Button
                variant="outline"
                className="max-sm:w-full"
                onClick={close}
              >
                Back to reservation
              </Button>
            )}
            {paid && !fromReservation && (
              <Link to="/reservations" className="block text-primary">
                Back to calendar
              </Link>
            )}
          </div>
          {history && <History bill={bill} />}
        </>
      )}
    </DialogDrawer>
  );
};

export default BillDrawer;
