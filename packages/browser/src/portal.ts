import { toast } from 'sonner';

export const day = (date: Date) =>
  date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'Asia/Manila',
  });

export const time = (date: Date) =>
  date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Manila',
  });

export const when = (date: Date) => day(date) + ' · ' + time(date);

export const doctor = (row: { firstName: string; lastName: string }) =>
  'Dr. ' + row.firstName.replace(/^Dr\.?\s+/i, '') + ' ' + row.lastName;

export const requestLabels = {
  BOOK: 'New appointment',
  MOVE: 'Reschedule',
  CANCEL: 'Cancellation',
};

export function failure(error: { message: string }) {
  toast.error(error.message);
}
