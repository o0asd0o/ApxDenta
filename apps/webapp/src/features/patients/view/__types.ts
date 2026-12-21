import type { AppRouter } from '@repo/domain/server';
import type { inferRouterOutputs } from '@trpc/server';

type Patients = inferRouterOutputs<AppRouter>['patients'];

export type Patient = NonNullable<Patients['getPatient']['data']>;

export type PatientRecord = NonNullable<Patients['getPatientRecord']['data']>;

export type Checkup = PatientRecord['checkups'][number];

export type Appointment = PatientRecord['reservations'][number];
