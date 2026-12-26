import { useQuery } from '@tanstack/react-query';
import React from 'react';

import CompactValue from '@/components/CompactValue';
import { useTRPC } from '@/lib/trpc';

type Props = {
  treatmentStatus: 'ACTIVE' | 'INACTIVE';
  assignedOnly?: boolean;
};

const TotalTreatments: React.FC<Props> = ({
  treatmentStatus,
  assignedOnly = false,
}) => {
  const trpc = useTRPC();

  const { data: totalTreatments } = useQuery(
    trpc.treatments.getTotalTreatments.queryOptions({
      status: treatmentStatus,
      assignedOnly,
    }),
  );

  return (
    <span className="text-lg font-semibold">
      <CompactValue value={totalTreatments?.data ?? 0} />
    </span>
  );
};

export default TotalTreatments;
