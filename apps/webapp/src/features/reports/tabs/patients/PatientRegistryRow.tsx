import { TableCell, TableRow } from '@repo/ui/components';
import { cn } from '@repo/ui/lib/utils';
import { Link } from '@tanstack/react-router';
import type React from 'react';

import {
  formatShortDate,
  lookupText,
  PATIENT_STATUS_LABELS,
  PATIENT_STATUS_STYLES,
} from '../../__helpers';
import type { PatientsReportData } from '../../__types';
import PatientRecallCell from './PatientRecallCell';

type Props = {
  patient: PatientsReportData['patients'][number];
};

const PatientRegistryRow: React.FC<Props> = ({ patient }) => {
  return (
    <TableRow>
      <TableCell>
        <Link
          to="/patients/$patientId"
          params={{ patientId: patient.id }}
          className="font-medium text-slate-900 hover:text-primary hover:underline"
        >
          {patient.name}
        </Link>
        <p className="text-xs text-slate-600">
          {patient.age} yrs, {patient.gender === 'MALE' ? 'Male' : 'Female'}
        </p>
      </TableCell>
      <TableCell>
        <span
          className={cn(
            'inline-flex rounded-md border px-2 py-0.5 text-xs font-medium',
            lookupText(
              PATIENT_STATUS_STYLES,
              patient.status,
              'bg-slate-100 text-slate-700 border-slate-200',
            ),
          )}
        >
          {lookupText(PATIENT_STATUS_LABELS, patient.status)}
        </span>
      </TableCell>
      <TableCell className="text-right tabular-nums text-slate-900">
        {patient.visitsInPeriod}
      </TableCell>
      <TableCell className="whitespace-nowrap text-xs text-slate-700">
        {formatShortDate(patient.lastVisitAt)}
      </TableCell>
      <TableCell className="whitespace-nowrap text-xs tabular-nums">
        {patient.latestBp ? (
          <span
            className={
              patient.elevatedBp
                ? 'font-semibold text-[#BE123C]'
                : 'text-slate-700'
            }
          >
            {patient.latestBp} mmHg
          </span>
        ) : (
          <span className="text-slate-600">Not recorded</span>
        )}
      </TableCell>
      <TableCell className="max-w-[220px] truncate text-xs text-slate-700">
        {[...patient.allergies, ...patient.conditions].join(', ') || 'None'}
      </TableCell>
      <TableCell>
        <PatientRecallCell
          needsRecall={patient.needsRecall}
          nextVisitAt={patient.nextVisitAt}
        />
      </TableCell>
    </TableRow>
  );
};

export default PatientRegistryRow;
