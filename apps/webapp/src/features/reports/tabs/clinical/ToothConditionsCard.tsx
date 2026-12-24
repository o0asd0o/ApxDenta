import { Card, CardContent, CardHeader, Skeleton } from '@repo/ui/components';
import type React from 'react';

import SummaryBreakdown from '@/components/SummaryBreakdown';

import type { ClinicalReportData } from '../../__types';

type Props = {
  data?: ClinicalReportData;
  isLoading: boolean;
};

const ToothConditionsCard: React.FC<Props> = ({ data, isLoading }) => {
  const conditions = data?.toothConditions.slice(0, 7) ?? [];
  const maxCases = Math.max(1, ...conditions.map((item) => item.totalCases));
  const medicalCount = data?.summary.medicalServicesCount ?? 0;
  const cosmeticCount = data?.summary.cosmeticServicesCount ?? 0;

  return (
    <Card className="gap-4 p-4 sm:p-5 bg-white border-gray-200 shadow-none">
      <CardHeader className="p-0">
        <h2 className="text-sm font-semibold text-slate-900">
          Diagnosed tooth conditions
        </h2>
        <p className="text-xs text-slate-600 mt-0.5">
          Top odontogram findings and clinical service mix
        </p>
      </CardHeader>
      <CardContent className="p-0 space-y-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-slate-700">
            Proposed services by category
          </p>
          <SummaryBreakdown
            loading={isLoading}
            segments={[
              {
                label: 'Medical services',
                count: medicalCount,
                color: 'bg-primary',
              },
              {
                label: 'Cosmetic services',
                count: cosmeticCount,
                color: 'bg-[#0D9488]',
              },
            ]}
          />
        </div>

        <div className="border-t border-gray-200 pt-3">
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-5/6" />
              <Skeleton className="h-5 w-4/6" />
              <Skeleton className="h-5 w-3/6" />
            </div>
          ) : conditions.length === 0 ? (
            <p className="py-4 text-xs text-slate-600">
              No tooth conditions were diagnosed during medical checkups in this
              period.
            </p>
          ) : (
            <div className="space-y-2.5">
              {conditions.map((item) => (
                <div key={item.id} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-medium text-slate-800">
                      <span className="font-semibold text-primary mr-1.5">
                        {item.code}
                      </span>
                      {item.name}
                    </span>
                    <span className="shrink-0 tabular-nums text-slate-600">
                      {item.totalCases}{' '}
                      {item.totalCases === 1 ? 'case' : 'cases'} (
                      {item.sharePercent.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{
                        width: `${Math.max(8, (item.totalCases / maxCases) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ToothConditionsCard;
