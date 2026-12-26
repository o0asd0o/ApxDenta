import { Button } from '@repo/ui/components';
import { FilePlus, Hospital, Monitor, Notebook, Pencil } from 'lucide-react';
import React, { useState } from 'react';

import ReservationId from '@/components/ReservationId';
import { cn } from '@/lib/utils';

import type { Reservation } from '../components/types';
import { initialDraft } from './__helpers';
import type { CheckupData } from './__types';
import { AgreementDocuments } from './AgreementDocuments';
import { CheckupSummary } from './CheckupSummary';
import type { RecordPanel } from './record';
import { ReservationInfo } from './ReservationInfo';
import ReservationOverviewEditDialog, {
  type ReservationEdit,
} from './ReservationOverviewEditDialog';
import { ReservationOverviewFooter } from './ReservationOverviewFooter';
import { ReservationOverviewPatientCard } from './ReservationOverviewPatientCard';

const sections = [
  { label: 'Appointment', icon: Hospital },
  { label: 'Medical Checkup', icon: Notebook },
  { label: 'Agreement documents', icon: FilePlus },
] as const;

type Props = {
  reservation: Reservation;
  data: CheckupData;
  canViewPrices?: boolean;
  canEditClinical?: boolean;
  fetching: boolean;
  saving: boolean;
  error?: string;
  resetError: () => void;
  onUpdate: (values: ReservationEdit, done: () => void) => void;
  onOpenPanel: (button: HTMLButtonElement, panel: RecordPanel) => void;
};

const ReservationOverview: React.FC<Props> = ({
  reservation,
  data,
  canViewPrices,
  canEditClinical,
  fetching,
  saving,
  error,
  resetError,
  onUpdate,
  onOpenPanel,
}) => {
  const [section, setSection] = useState(0);
  const [edit, setEdit] = useState<ReservationEdit>();
  const { status, note } = data.reservation;
  const active = status === 'PENDING' || status === 'ENCOUNTER';
  const showPrices = canViewPrices ?? data.canViewPrices;
  const allowClinicalEdit = canEditClinical ?? data.canEditClinical;

  const openEditor = () => {
    if (!active) return;
    resetError();
    setEdit({
      previousStatus: status,
      previousNote: note,
      status,
      note: note ?? '',
    });
  };

  return (
    <div className="flex min-h-0 flex-1 bg-slate-50 text-sm text-slate-800 max-sm:flex-col">
      <nav
        aria-label="Reservation sections"
        className="flex shrink-0 items-center gap-3 px-3.5 py-2 sm:flex-col sm:py-5"
      >
        {sections.map(({ label, icon: Icon }, i) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            title={label}
            aria-pressed={section === i}
            className={cn(
              'grid size-9 place-items-center rounded-full bg-white text-slate-500 shadow-xs hover:text-primary',
              section === i && 'text-primary ring-1 ring-primary/15',
            )}
            onClick={() => setSection(i)}
          >
            <Icon className="size-[18px]" />
          </button>
        ))}
      </nav>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col rounded-t-2xl bg-white sm:rounded-l-3xl">
        <div className="flex min-h-14 flex-wrap items-center gap-1 sm:gap-2 px-4 sm:px-6 sm:pr-16 sm:min-h-[68px]">
          <span className="text-slate-500">Reservation ID</span>
          <strong className="text-base">
            <ReservationId id={reservation.id} />
          </strong>
          <span className="hidden sm:flex items-center gap-2 text-[10px] uppercase font-semibold text-slate-500">
            <span>•</span> <Monitor size={15} /> Manual appointment
          </span>
          {active && (
            <Button
              aria-label="Edit reservation"
              variant="outline"
              className="ml-auto size-8 p-0 text-slate-500"
              onClick={openEditor}
            >
              <Pencil size={16} />
            </Button>
          )}
        </div>
        <div
          className="flex-1 overflow-y-auto pb-4 [overflow-wrap:anywhere]"
          key={section}
        >
          <ReservationOverviewPatientCard
            data={data}
            active={active}
            onEdit={openEditor}
          />
          {section === 0 ? (
            <ReservationInfo
              reservation={reservation}
              data={data}
              canViewPrices={showPrices}
            />
          ) : (
            <div className="space-y-4 px-4 pt-6 sm:px-6">
              {!data.current ? (
                <p className="text-slate-500">
                  {section === 1
                    ? 'No medical checkup recorded for this reservation.'
                    : 'Save a medical checkup to view agreement documents.'}
                </p>
              ) : section === 1 ? (
                <CheckupSummary data={data} canViewPrices={showPrices} />
              ) : (
                <AgreementDocuments
                  reservationId={reservation.id}
                  data={data}
                  draft={initialDraft(data)}
                  saved
                />
              )}
            </div>
          )}
        </div>
        {active && allowClinicalEdit && (
          <ReservationOverviewFooter
            data={data}
            fetching={fetching}
            onOpenPanel={(button, panel) => {
              if (panel === 'checkup' && !data.editable) setSection(1);
              else onOpenPanel(button, panel);
            }}
          />
        )}
      </div>
      <ReservationOverviewEditDialog
        edit={edit}
        saving={saving}
        error={error}
        onClose={() => setEdit(undefined)}
        onChange={(next) => setEdit(next)}
        onUpdate={onUpdate}
      />
    </div>
  );
};

export { ReservationOverview };

export default ReservationOverview;
