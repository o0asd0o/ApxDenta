import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Textarea,
} from '@repo/ui/components';
import React from 'react';

import { SelectField } from '@/components/SelectField';

import { getWorkflowStatusVisual } from '../components/reservationVisuals';

const activeStatuses = ['PENDING', 'ENCOUNTER'] as const;

const statuses = [...activeStatuses, 'CANCELLED'] as const;

const statusOptions = statuses.map((value) => ({
  value,
  label: getWorkflowStatusVisual(value).label,
}));

type ActiveStatus = (typeof activeStatuses)[number];

export type ReservationEdit = {
  previousStatus: ActiveStatus;
  previousNote: string | null;
  status: (typeof statuses)[number];
  note: string;
};

type Props = {
  edit?: ReservationEdit;
  saving: boolean;
  error?: string;
  onClose: () => void;
  onChange: (edit: ReservationEdit) => void;
  onUpdate: (values: ReservationEdit, done: () => void) => void;
};

const ReservationOverviewEditDialog: React.FC<Props> = ({
  edit,
  saving,
  error,
  onClose,
  onChange,
  onUpdate,
}) => {
  const cancelling = edit?.status === 'CANCELLED';

  return (
    <Dialog
      open={!!edit}
      onOpenChange={(open) => {
        if (!open && !saving) onClose();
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
              onValueChange={(status) => onChange({ ...edit, status })}
            />
          </div>
          <label htmlFor="reservation-note" className="grid gap-2">
            Appointment note
            <Textarea
              id="reservation-note"
              maxLength={200}
              rows={3}
              value={edit.note}
              onChange={(e) => onChange({ ...edit, note: e.target.value })}
            />
          </label>
          {error && (
            <p role="alert" className="text-red-600">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button disabled={saving} variant="ghost" onClick={onClose}>
              {cancelling ? 'Keep reservation' : 'Cancel'}
            </Button>
            <Button
              disabled={saving}
              variant={cancelling ? 'destructive' : 'primary'}
              isLoading={saving}
              onClick={() => onUpdate(edit, onClose)}
            >
              {cancelling ? 'Cancel reservation' : 'Save changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
};

export { ReservationOverviewEditDialog };

export default ReservationOverviewEditDialog;
