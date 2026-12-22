import type { AppRouter } from '@repo/domain/server';
import type { inferRouterOutputs } from '@trpc/server';

type Billing = inferRouterOutputs<AppRouter>['billing'];

export type Sale = Billing['list']['data'][number];

export type Bill = Billing['getBill']['data'];

export type Line = Bill['items'][number];

export type Candidate = Billing['findReservations']['data'][number];
