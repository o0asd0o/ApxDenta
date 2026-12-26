import { TableCell, TableRow } from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import type React from 'react';

import {
  EMPLOYMENT_TYPE_LABELS,
  formatPercentValue,
  formatReportMoney,
  lookupText,
} from '../../__helpers';
import type { ProvidersReportData } from '../../__types';

type Props = {
  doctor: ProvidersReportData['doctors'][number];
  canViewFinance: boolean;
  showStaffLink: boolean;
};

const DoctorProductivityRow: React.FC<Props> = ({
  doctor,
  canViewFinance,
  showStaffLink,
}) => {
  return (
    <TableRow>
      <TableCell>
        {showStaffLink ? (
          <Link
            to="/staff-list/$staffId"
            params={{ staffId: doctor.id }}
            className="font-medium text-slate-900 hover:text-primary hover:underline"
          >
            {doctor.name}
          </Link>
        ) : (
          <span className="font-medium text-slate-900">{doctor.name}</span>
        )}
        <p className="text-xs text-slate-600">
          {lookupText(EMPLOYMENT_TYPE_LABELS, doctor.employmentType)}
        </p>
      </TableCell>
      <TableCell className="text-slate-700">{doctor.specialty}</TableCell>
      <TableCell className="text-right tabular-nums text-slate-900">
        {doctor.totalVisits}
      </TableCell>
      <TableCell className="text-right tabular-nums text-slate-700">
        {doctor.completedVisits} ({formatPercentValue(doctor.completionRate)})
      </TableCell>
      <TableCell className="text-right tabular-nums text-slate-900">
        {doctor.chairHours.toFixed(1)}h
      </TableCell>
      <TableCell className="text-right tabular-nums text-slate-700">
        {doctor.checkupsCount}
      </TableCell>
      <TableCell className="text-right tabular-nums text-slate-700">
        {doctor.proposedServices > 0
          ? formatPercentValue(doctor.acceptanceRate)
          : 'N/A'}
      </TableCell>
      {canViewFinance && (
        <>
          <TableCell className="text-right tabular-nums text-slate-700">
            {doctor.billedPerChairHour !== null
              ? formatReportMoney(doctor.billedPerChairHour, true)
              : 'N/A'}
          </TableCell>
          <TableCell className="text-right font-medium tabular-nums text-slate-900">
            {formatReportMoney(doctor.billedTotal ?? 0, true)}
          </TableCell>
        </>
      )}
    </TableRow>
  );
};

export default DoctorProductivityRow;
