import { doctor, when, requestLabels } from '@repo/browser/portal';
import type { AppRouter } from '@repo/domain/server';
import type { inferRouterOutputs } from '@trpc/server';

type Api = inferRouterOutputs<AppRouter>['portal'];

export type Workspace = NonNullable<Api['workspace']>;

export type Visit = Workspace['appointments'][number];

export type PageProps = { data: Workspace };

export const dayKey = (date: Date) =>
  date.toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' });

export function initialDay() {
  const tomorrow = new Date(Date.now() + 86400000);

  return new Date(dayKey(tomorrow)).getUTCDay() === 0
    ? dayKey(new Date(tomorrow.getTime() + 86400000))
    : dayKey(tomorrow);
}

export const upcoming = (r: Visit) =>
  r.status === 'PENDING' && r.startTime.getTime() > Date.now();

export const balance = (data: Workspace) =>
  data.bills.reduce(
    (sum, b) => sum + (b.status === 'UNPAID' ? Number(b.amount) : 0),
    0,
  );

export const decisions = {
  OPEN: 'Awaiting clinic review',
  APPROVED: 'Approved',
  DECLINED: 'Declined',
};

export const visitLabels = {
  PENDING: 'Scheduled',
  ENCOUNTER: 'In progress',
  CANCELLED: 'Cancelled',
  DONE: 'Completed',
  NO_SHOW: 'Missed',
};

export function notices({
  identity,
  appointments,
  requests,
  bills,
}: Workspace) {
  const alerts = [];

  for (const visit of appointments) {
    if (visit.status === 'CANCELLED' || visit.status === 'PENDING') {
      alerts.push({
        at: visit.updatedAt,
        title:
          visit.status === 'CANCELLED'
            ? 'Appointment cancelled'
            : 'Appointment scheduled',
        body: visit.treatment + ' · ' + when(visit.startTime),
        page: 'visits',
      });
    }

    const reminder = new Date(visit.startTime.getTime() - 86400000);

    if (
      identity.reminders &&
      upcoming(visit) &&
      reminder.getTime() <= Date.now()
    ) {
      alerts.push({
        at: new Date(Math.max(reminder.getTime(), visit.updatedAt.getTime())),
        title: 'Visit in the next 24 hours',
        body: doctor(visit) + ' · ' + when(visit.startTime),
        page: 'visits',
      });
    }
  }

  for (const r of requests)
    if (r.reviewedAt)
      alerts.push({
        at: r.reviewedAt,
        title: requestLabels[r.kind] + ' · ' + decisions[r.status],
        body: r.treatment + ' · ' + when(r.startTime),
        page: 'visits',
      });

  for (const b of bills)
    alerts.push({
      at: b.paidAt ?? b.createdAt,
      title: b.status === 'PAID' ? 'Payment received' : 'New bill',
      body: 'Bill #' + b.id,
      page: 'bills',
    });

  return alerts.sort((a, b) => b.at.getTime() - a.at.getTime());
}
