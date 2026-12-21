import { Badge } from '@repo/ui/components';
import React from 'react';

const TreatmentSampleBadge: React.FC = () => {
  return (
    <Badge
      variant="default"
      className="bg-gray-100 text-gray-700 uppercase rounded-full text-[10px]"
    >
      Sample
    </Badge>
  );
};

export default TreatmentSampleBadge;
