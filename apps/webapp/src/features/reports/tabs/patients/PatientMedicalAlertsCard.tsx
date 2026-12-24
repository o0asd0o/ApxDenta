import { Card, CardContent, CardHeader, Skeleton } from '@repo/ui/components';
import { AlertTriangle } from 'lucide-react';
import type React from 'react';

import { lookupText, OCCLUSION_LABELS } from '../../__helpers';
import type { PatientsReportData } from '../../__types';

type Props = {
  data?: PatientsReportData;
  isLoading: boolean;
};

const PatientMedicalAlertsCard: React.FC<Props> = ({ data, isLoading }) => {
  const summary = data?.summary;
  const allergies = data?.medicalAlerts.topAllergies ?? [];
  const conditions = data?.medicalAlerts.topConditions ?? [];
  const occlusion = data?.medicalAlerts.occlusionBreakdown ?? [];

  const nonNormalOcclusion = occlusion.filter(
    (entry) => entry.key !== 'NORMAL' && entry.count > 0,
  );

  return (
    <Card className="gap-4 p-4 sm:p-5 bg-white border-gray-200 shadow-none">
      <CardHeader className="flex flex-row items-start justify-between gap-2 p-0">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Medical risk alerts & safety flags
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Latest checkup allergies, systemic conditions, and elevated blood
            pressure (current clinic snapshot)
          </p>
        </div>
        <AlertTriangle
          className="size-4 text-[#B45309] shrink-0 mt-0.5"
          aria-hidden="true"
        />
      </CardHeader>

      <CardContent className="p-0 space-y-4">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:items-start">
              <div className="grid grid-cols-3 gap-2 rounded-lg bg-gray-50 p-3 text-center">
                <div>
                  <p className="text-lg font-semibold text-[#BE123C] tabular-nums">
                    {summary?.patientsWithAllergies ?? 0}
                  </p>
                  <p className="text-xs text-slate-600">Allergies</p>
                </div>
                <div className="border-x border-gray-200">
                  <p className="text-lg font-semibold text-[#B45309] tabular-nums">
                    {summary?.patientsWithConditions ?? 0}
                  </p>
                  <p className="text-xs text-slate-600">Conditions</p>
                </div>
                <div>
                  <p className="text-lg font-semibold text-slate-900 tabular-nums">
                    {summary?.patientsWithElevatedBp ?? 0}
                  </p>
                  <p className="text-xs text-slate-600">BP 140/90+</p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase text-slate-600">
                  Top Allergies
                </p>
                {allergies.length === 0 ? (
                  <p className="text-xs text-slate-600">
                    No allergies documented.
                  </p>
                ) : (
                  <ul className="space-y-1.5 text-xs">
                    {allergies.slice(0, 5).map((item) => (
                      <li
                        key={item.label}
                        className="flex items-center justify-between gap-2"
                      >
                        <span className="truncate text-slate-800">
                          {item.label}
                        </span>
                        <span className="font-semibold text-[#BE123C] tabular-nums shrink-0">
                          {item.count}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase text-slate-600">
                  Systemic Conditions
                </p>
                {conditions.length === 0 ? (
                  <p className="text-xs text-slate-600">
                    No systemic conditions documented.
                  </p>
                ) : (
                  <ul className="space-y-1.5 text-xs">
                    {conditions.slice(0, 5).map((item) => (
                      <li
                        key={item.label}
                        className="flex items-center justify-between gap-2"
                      >
                        <span className="truncate text-slate-800">
                          {item.label}
                        </span>
                        <span className="font-semibold text-[#B45309] tabular-nums shrink-0">
                          {item.count}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {nonNormalOcclusion.length > 0 && (
              <div className="border-t border-gray-200 pt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-700">
                <span className="font-semibold uppercase text-slate-600">
                  Non-normal occlusion:
                </span>
                {nonNormalOcclusion.map((entry) => (
                  <span key={entry.key} className="tabular-nums">
                    {lookupText(OCCLUSION_LABELS, entry.key)}:{' '}
                    <strong className="text-slate-900">
                      {entry.count} ({entry.percent.toFixed(1)}%)
                    </strong>
                  </span>
                ))}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default PatientMedicalAlertsCard;
