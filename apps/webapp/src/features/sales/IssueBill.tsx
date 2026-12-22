import { issueBillInput, type IssueBillInput } from '@repo/schemas';
import { Button } from '@repo/ui/components';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import type React from 'react';
import { useState } from 'react';
import { toast } from 'sonner';

import DialogDrawer from '@/components/dialog/DialogDrawer';
import { useSheetDismiss } from '@/components/dialog/use-sheet-dismiss';
import { useTRPC } from '@/lib/trpc';

import { money } from '../accounts/__helpers';
import { useBillingCandidates, useRefreshSales } from './__common/queries';
import { defaultType, initialLines, field, lineTotal } from './__helpers';
import type { Candidate } from './__types';
import LineEditor from './LineEditor';
import ReservationPicker from './ReservationPicker';

type Props = {
  fixedVisit?: Candidate;
  close: () => void;
  issued: (id: number) => void;
};

const IssueBill: React.FC<Props> = ({ close, issued, fixedVisit }) => {
  const { drawerProps } = useSheetDismiss(close);
  const trpc = useTRPC();
  const refresh = useRefreshSales();
  const [search, setSearch] = useState('');
  const [visit, setVisit] = useState(fixedVisit);
  const [asset, setAsset] = useState('');
  const [cost, setCost] = useState('');

  const [type, setType] = useState(() => defaultType(fixedVisit));

  const [amount, setAmount] = useState('');
  const [lines, setLines] = useState(() => initialLines(fixedVisit));

  const reservations = useBillingCandidates(search, !fixedVisit);

  const accounts = useQuery(trpc.assets.getAllAssets.queryOptions({}));

  const active = accounts.data?.data.accounts.filter(
    (account) => account.isActive,
  );

  const issue = useMutation(
    trpc.billing.issue.mutationOptions({
      onSuccess: async (result) => {
        await refresh();
        issued(result.data.id);
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const booking = type === 'RESERVATION_FEE';
  const total = booking ? Number(amount) : lineTotal(lines);

  return (
    <DialogDrawer
      {...drawerProps}
      title="Issue bill"
      busy={issue.isPending}
      bodyClassName="text-sm"
      onSubmit={(event) => {
        event.preventDefault();

        const parsed = issueBillInput.safeParse({
          reservationId: visit?.reservationId,
          assetId: asset || active?.[0]?.id,
          billType: type,
          amount: booking ? amount : total.toFixed(2),
          directCost: cost || undefined,
          items: booking ? undefined : lines,
        });

        if (!parsed.success) {
          toast.error(
            'Select a reservation and account, then check amounts and quantities.',
          );

          return;
        }

        issue.mutate(parsed.data);
      }}
      footer={
        <Button
          variant="primary"
          type="submit"
          disabled={
            !visit || !active?.length || issue.isPending || !(total > 0)
          }
        >
          Issue bill · {money(total || 0, true)}
        </Button>
      }
    >
      {accounts.error || reservations.error ? (
        <p role="alert">Unable to load reservations or accounts.</p>
      ) : active?.length === 0 ? (
        <Link className="text-primary" to="/accounts">
          Open an active account to issue bills
        </Link>
      ) : null}
      <ReservationPicker
        search={search}
        setSearch={setSearch}
        visit={visit}
        items={reservations.data?.data}
        setVisit={(item) => {
          setVisit(item);
          setAmount('');
          setCost('');
          setType(defaultType(item));
          setLines(initialLines(item));
        }}
        locked={!!fixedVisit}
      />
      <label>
        Clinic account
        <select
          className={field}
          required
          value={asset || active?.[0]?.id || ''}
          onChange={(event) => setAsset(event.target.value)}
        >
          {active?.map((account) => (
            <option key={account.id} value={account.id}>
              {account.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Bill for
        <select
          className={field}
          value={type}
          onChange={(event) =>
            setType(event.target.value as IssueBillInput['billType'])
          }
        >
          <option
            disabled={visit?.issuedTypes.includes('RESERVATION_FEE')}
            value="RESERVATION_FEE"
          >
            Booking fee
          </option>
          <option
            disabled={visit?.issuedTypes.includes('TREATMENT_FEE')}
            value="TREATMENT_FEE"
          >
            Treatment
          </option>
        </select>
      </label>
      {booking ? (
        <label>
          Booking fee (₱)
          <input
            className={field}
            required
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        </label>
      ) : (
        visit && <LineEditor lines={lines} change={setLines} />
      )}
      <label>
        Direct cost (₱, optional)
        <input
          className={field}
          type="number"
          min="0"
          step="0.01"
          value={cost}
          onChange={(event) => setCost(event.target.value)}
        />
        <span className="text-xs text-slate-500">
          Enter 0 for no cost. Blank leaves gross profit unknown.
        </span>
      </label>
    </DialogDrawer>
  );
};

export default IssueBill;
