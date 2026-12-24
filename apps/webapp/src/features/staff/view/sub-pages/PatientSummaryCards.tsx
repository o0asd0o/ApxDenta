import { Card, CardContent, Skeleton } from '@repo/ui/components';
import { TrendingDown, TrendingUp } from 'lucide-react';
import React from 'react';

import CompactValue from '@/components/CompactValue';

type Props = {
  isLoading: boolean;
  totalPatients: number;
  activePatients: number;
  newPatients: number;
};

const PatientSummaryCards: React.FC<Props> = ({
  isLoading,
  totalPatients,
  activePatients,
  newPatients,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card className="py-0">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">
                Total Patients
              </p>
              <p className="text-2xl font-semibold mt-1">
                {isLoading ? (
                  <Skeleton className="h-8 w-12" />
                ) : (
                  <CompactValue value={totalPatients} />
                )}
              </p>
            </div>
            <div className="p-3 rounded-lg">
              <TrendingUp className="size-10 md:size-12 text-green-200" />
            </div>
          </div>
        </CardContent>
      </Card>
      <Card className="py-0">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">
                Active Patients
              </p>
              <p className="text-2xl font-semibold mt-1">
                {isLoading ? (
                  <Skeleton className="h-8 w-12" />
                ) : (
                  <CompactValue value={activePatients} />
                )}
              </p>
            </div>
            <div className="p-3 rounded-lg">
              <TrendingUp className="size-10 md:size-12 text-green-200" />
            </div>
          </div>
        </CardContent>
      </Card>
      <Card className="py-0">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">
                New Patients
              </p>
              <p className="text-2xl font-semibold mt-1">
                {isLoading ? (
                  <Skeleton className="h-8 w-12" />
                ) : (
                  <CompactValue value={newPatients} />
                )}
              </p>
            </div>
            <div className="p-3 rounded-lg">
              <TrendingDown className="size-10 md:size-12 text-red-200" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PatientSummaryCards;
