import { useQuery } from '@tanstack/react-query';
import type React from 'react';

import CompactValue from '@/components/CompactValue';
import { useTRPC } from '@/lib/trpc';

import type { PatientScope } from '../__types';

type Props = {
  isActive: boolean;
  scope: PatientScope;
};

const TotalPatients: React.FC<Props> = ({ isActive, scope }) => {
  const trpc = useTRPC();

  const { data } = useQuery(
    trpc.patients.getTotalPatients.queryOptions({
      isActive,
      scope,
    }),
  );

  return (
    <span className="font-semibold text-lg">
      <CompactValue value={data?.data.count ?? 0} />
    </span>
  );
};

export default TotalPatients;
