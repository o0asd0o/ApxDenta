import { Button } from '@repo/ui/components';
import React, { useRef, useState } from 'react';
import { toast } from 'sonner';

import { StackDialogDrawer } from '@/components/dialog/stacked/StackDialogDrawer';
import { useCurrentIndexAction } from '@/components/dialog/stacked/StackProvider';
import { useViewer } from '@/hooks/use-viewer';

import type { Reservation } from '../components/types';
import FinishTreatment from './FinishTreatment';
import { MedicalCheckup } from './MedicalCheckup';
import MedicalRecordForm from './MedicalRecordForm';
import { canResumePanel, panelTitle, type RecordPanel } from './record';
import { ReservationOverview } from './ReservationOverview';
import { useMedicalRecord } from './useMedicalRecord';
import { useReservationCheckup } from './useReservationCheckup';

type Props = {
  resume?: 'record' | 'checkup';
  reservation: Reservation;
  open: boolean;
  setOpen: (open: boolean) => void;
};

const ReservationStack: React.FC<Props> = ({
  resume,
  reservation,
  open,
  setOpen,
}) => {
  const panelTrigger = useRef<HTMLButtonElement>(null);
  const setIndex = useCurrentIndexAction('set');
  const [panel, setPanel] = useState<RecordPanel>('checkup');
  const viewer = useViewer();
  const closePanel = () => setIndex(0);

  const { record, finish, recordDraft } = useMedicalRecord(
    reservation.id,
    closePanel,
  );

  const { data, isError, refetch, isFetching, draft, update, save } =
    useReservationCheckup(reservation.id, closePanel);

  const canViewPrices = Boolean(
    viewer?.permissions.billing && data?.canViewPrices && data.billingAccess,
  );

  const canEditClinical = Boolean(
    viewer?.permissions.clinicalRecords && data?.canEditClinical,
  );

  const resumed = useRef(false);
  React.useEffect(() => {
    if (!resume || !open || !data || !viewer || resumed.current) return;
    resumed.current = true;

    if (!canEditClinical || !canResumePanel(resume, data)) return;
    setPanel(resume);
    setIndex(1);
  }, [resume, open, data, viewer, canEditClinical, setIndex]);

  const matchingVersion =
    recordDraft.variables &&
    data?.current?.id === recordDraft.variables.checkupId &&
    data.current.updatedAt.getTime() ===
      recordDraft.variables.expectedUpdatedAt.getTime();

  const recordProgress =
    matchingVersion && (recordDraft.isPending || recordDraft.isError)
      ? recordDraft.variables.progress
      : data?.recordProgress;

  return (
    <StackDialogDrawer
      open={open}
      setOpen={setOpen}
      busy={
        save.isPending ||
        update.isPending ||
        record.isPending ||
        finish.isPending
      }
      dismissTopOnly
      stacks={[
        {
          id: 'reservation',
          title: 'Reservation details',
          rawBody: true,
          headerClassName: 'sr-only',
          contentClassName: 'z-50 sm:max-w-[620px]',
          component: isError ? (
            <div role="alert" className="p-6">
              Could not load reservation.{' '}
              <Button variant="secondary" onClick={() => refetch()}>
                Retry
              </Button>
            </div>
          ) : data ? (
            <ReservationOverview
              reservation={reservation}
              data={{ ...data, recordProgress }}
              canViewPrices={canViewPrices}
              canEditClinical={canEditClinical}
              fetching={isFetching}
              saving={update.isPending}
              error={update.error?.message}
              resetError={update.reset}
              onUpdate={(input, onSuccess) =>
                update.mutate(
                  { reservationId: reservation.id, ...input },
                  { onSuccess },
                )
              }
              onOpenPanel={(button, next = 'checkup') => {
                if (!canEditClinical) return;
                record.reset();
                finish.reset();
                setPanel(next);
                panelTrigger.current = button;
                toast.dismiss('medical-checkup-saved');
                setIndex(1);
              }}
            />
          ) : (
            <output className="p-6 text-sm">Loading reservation…</output>
          ),
        },
        {
          id: panel,
          title: panelTitle(panel, !!data?.current?.record),
          contentClassName: 'z-50',
          returnFocusRef: panelTrigger,
          rawBody: true,
          component: !canEditClinical ? (
            <></>
          ) : data?.current && panel === 'record' ? (
            <MedicalRecordForm
              reservationId={reservation.id}
              checkup={data.current}
              progress={recordProgress}
              onSaveDraft={recordDraft.mutate}
              draftStatus={matchingVersion ? recordDraft.status : 'idle'}
              onCancel={closePanel}
              onSave={record.mutate}
              busy={record.isPending}
              error={record.error?.message}
            />
          ) : data?.current && panel === 'finish' ? (
            <FinishTreatment
              hasDraft={!!recordProgress}
              reservationId={reservation.id}
              checkup={data.current}
              treatments={data.treatments}
              onCancel={closePanel}
              onFinish={finish.mutate}
              busy={finish.isPending}
              error={finish.error?.message}
            />
          ) : data && panel === 'checkup' ? (
            <MedicalCheckup
              data={
                (draft.isPending || draft.isError) &&
                data.current?.updatedAt.getTime() ===
                  draft.variables.expectedUpdatedAt?.getTime()
                  ? { ...data, progress: draft.variables.progress }
                  : data
              }
              reservationId={reservation.id}
              busy={save.isPending}
              onSaveDraft={draft.mutate}
              draftStatus={draft.status}
              onSave={save.mutate}
              onCancel={() => setIndex(0)}
            />
          ) : (
            <></>
          ),
        },
      ]}
    />
  );
};

export { ReservationStack };

export default ReservationStack;
