import { useQuery } from '@tanstack/react-query';
import React from 'react';

import CompactValue from '@/components/CompactValue';
import { useTRPC } from '@/lib/trpc';

type Props = {
  treatmentStatus: 'ACTIVE' | 'INACTIVE';
};

const TotalTreatments: React.FC<Props> = ({ treatmentStatus }) => {
  const trpc = useTRPC();

  const { data: totalTreatments } = useQuery(
    trpc.treatments.getTotalTreatments.queryOptions({
      status: treatmentStatus,
    }),
  );

  return (
    <span className="text-lg font-semibold">
      {totalTreatments?.data ? (
        <CompactValue value={totalTreatments.data} />
      ) : (
        ''
      )}
    </span>
  );
};

export default TotalTreatments;
