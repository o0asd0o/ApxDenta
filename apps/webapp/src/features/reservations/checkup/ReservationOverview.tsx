import { SelectField } from '@/components/SelectField';
import { cn } from '@/lib/utils';
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Textarea,
} from '@repo/ui/components';
import {
  CheckCircle2,
  ChevronDown,
  ClipboardPlus,
  FilePlus,
  Hospital,
  Info,
  Monitor,
  Notebook,
  NotebookPen,
  Pencil,
  StickyNote,
} from 'lucide-react';
import { useState } from 'react';
import {
  ReservationStatusPill,
  getWorkflowStatusVisual,
} from '../components/reservationVisuals';
import type { Reservation } from '../components/types';
import { AgreementDocuments } from './AgreementDocuments';
import { CheckupSummary } from './CheckupSummary';
import { ReservationInfo } from './ReservationInfo';
import { initialDraft } from './__helpers';
import type { CheckupData } from './__types';

const sections = [
  { label: 'Appointment', icon: Hospital },
  { label: 'Medical Checkup', icon: Notebook },
  { label: 'Agreement documents', icon: FilePlus },
] as const;

const activeStatuses = ['PENDING', 'ENCOUNTER'] as const;
const statusOptions = activeStatuses.map((value) => ({
  value,
  label: getWorkflowStatusVisual(value).label,
}));

type ActiveStatus = (typeof activeStatuses)[number];
type Edit = {
  previousStatus: ActiveStatus;
  previousNote: string | null;
  status: ActiveStatus;
  note: string;
};
type Props = {
  reservation: Reservation;
  data: CheckupData;
  fetching: boolean;
  saving: boolean;
  error?: string;
  resetError: () => void;
  onUpdate: (values: Edit, done: () => void) => void;
  onCheckup: (button: HTMLButtonElement) => void;
};

export function ReservationOverview({
  reservation,
  data,
  fetching,
  saving,
  error,
  resetError,
  onUpdate,
  onCheckup,
}: Props) {
  const [section, setSection] = useState(0);
  const [edit, setEdit] = useState<Edit>();
  const { firstName, lastName, status, note } = data.reservation;
  const active = status === 'PENDING' || status === 'ENCOUNTER';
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
  const name = `${firstName} ${lastName}`;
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
        <div className="flex min-h-14 items-center gap-2 px-4 sm:px-6 sm:pr-16 sm:min-h-[68px]">
          <span className="text-slate-500">Reservation ID</span>
          <span
            title={reservation.id}
            className="font-bold text-base uppercase"
          >
            #{reservation.id.slice(0, 8)}
          </span>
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
          <div className="mx-4 sm:mx-6 rounded-lg border border-gray-200">
            <div className="flex flex-wrap items-center gap-2 px-3 py-3 sm:gap-3 sm:p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-fuchsia-400 text-base font-semibold text-white uppercase">
                {firstName[0]}
                {lastName[0]}
              </span>
              <div className="min-w-28 flex-1">
                <div className="text-[11px] text-slate-500">Patient name</div>
                <h2 className="font-semibold text-base sm:text-lg">{name}</h2>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[11px] text-slate-500">Status</span>
                {active ? (
                  <button
                    type="button"
                    className="flex items-center gap-1 rounded-md border px-2 py-1 hover:bg-slate-50"
                    aria-label="Edit reservation status"
                    onClick={openEditor}
                  >
                    <ReservationStatusPill
                      status={status}
                      className="text-xs ring-0 bg-transparent"
                    />
                    <ChevronDown size={14} />
                  </button>
                ) : (
                  <ReservationStatusPill status={status} className="text-xs" />
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 border-t bg-gray-50/60 px-3 py-2 sm:px-4 sm:py-3 text-xs text-slate-500">
              <StickyNote className="size-[17px] shrink-0" />
              <span className="whitespace-pre-wrap">
                {note || 'No appointment note'}
              </span>
              {active && (
                <button
                  type="button"
                  onClick={openEditor}
                  className="ml-auto py-1 font-medium text-primary hover:underline"
                >
                  {note ? 'Edit' : 'Add note'}
                </button>
              )}
            </div>
          </div>
          {section === 0 ? (
            <ReservationInfo reservation={reservation} data={data} />
          ) : (
            <div className="space-y-4 px-4 pt-6 sm:px-6">
              {!data.current ? (
                <p className="text-slate-500">
                  {section === 1
                    ? 'No medical checkup recorded for this reservation.'
                    : 'Save a medical checkup to view agreement documents.'}
                </p>
              ) : section === 1 ? (
                <CheckupSummary data={data} />
              ) : (
                <AgreementDocuments
                  data={data}
                  draft={initialDraft(data)}
                  saved
                />
              )}
            </div>
          )}
        </div>
        {active && (
          <footer className="space-y-2.5 border-t px-4 py-3 sm:px-6 shadow-[0_-4px_12px_rgb(0_0_0/0.03)]">
            <div className="grid grid-cols-2 gap-2.5">
              <Button
                variant={data.current ? 'success' : 'secondary'}
                disabled={fetching || !data.editable}
                className={cn(
                  'gap-2 min-h-10 px-1 max-sm:text-xs whitespace-normal leading-tight',
                  !data.current && 'border-dashed border-primary',
                )}
                onClick={(event) => onCheckup(event.currentTarget)}
              >
                <ClipboardPlus className="size-[18px] shrink-0 max-sm:hidden" />
                {data.progress
                  ? 'Resume Medical Checkup'
                  : data.current
                    ? 'Edit Medical Checkup'
                    : 'Add Medical Checkup'}
                {data.current && (
                  <CheckCircle2 className="size-4 shrink-0 max-sm:hidden" />
                )}
              </Button>
              <Button
                variant="secondary"
                disabled
                className="gap-2 min-h-10 px-1 max-sm:text-xs whitespace-normal leading-tight border-dashed border-primary-300"
              >
                <NotebookPen className="size-[18px] shrink-0 max-sm:hidden" />{' '}
                Add Medical Record
              </Button>
            </div>
            <Button
              disabled
              className="min-h-10 w-full disabled:bg-gray-200 disabled:text-gray-500"
            >
              Finish
            </Button>
            <p className="flex items-center justify-center gap-2 text-center text-xs text-slate-500">
              <Info className="size-4 shrink-0" />{' '}
              {data.current
                ? 'A medical record is required to finish treatment.'
                : 'Add a medical checkup and medical record to finish treatment.'}
            </p>
          </footer>
        )}
      </div>
      <Dialog
        open={!!edit}
        onOpenChange={(open) => {
          if (!open && !saving) setEdit(undefined);
        }}
      >
        {edit && (
          <DialogContent
            aria-describedby={undefined}
            className="max-h-[90dvh] overflow-y-auto rounded-2xl"
          >
            <DialogTitle>Edit reservation</DialogTitle>
            <div className="grid gap-2">
              <label htmlFor="reservation-status">Status</label>
              <SelectField
                id="reservation-status"
                value={edit.status}
                options={statusOptions}
                onValueChange={(status) => setEdit({ ...edit, status })}
              />
            </div>
            <label htmlFor="reservation-note" className="grid gap-2">
              Appointment note
              <Textarea
                id="reservation-note"
                maxLength={200}
                rows={3}
                value={edit.note}
                onChange={(e) => setEdit({ ...edit, note: e.target.value })}
              />
            </label>
            {error && (
              <p role="alert" className="text-red-600">
                {error}
              </p>
            )}
            <DialogFooter>
              <Button
                disabled={saving}
                variant="ghost"
                onClick={() => setEdit(undefined)}
              >
                Cancel
              </Button>
              <Button
                disabled={saving}
                isLoading={saving}
                onClick={() => onUpdate(edit, () => setEdit(undefined))}
              >
                Save changes
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
