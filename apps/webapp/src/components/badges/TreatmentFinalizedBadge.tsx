import { Badge } from '@repo/ui/components';
import React from 'react';

const TreatmentFinalizedBadge: React.FC = () => {
  return (
    <Badge
      variant="default"
      className="bg-conic-100 text-conic-700 uppercase rounded-full text-[10px]"
    >
      Finalized
    </Badge>
  );
};

export default TreatmentFinalizedBadge;
