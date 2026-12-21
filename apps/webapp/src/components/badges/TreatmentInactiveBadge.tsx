import { Badge } from '@repo/ui/components';
import React from 'react';

const TreatmentInactiveBadge: React.FC = () => {
  return (
    <Badge
      variant="default"
      className="bg-red-100 text-red-700 uppercase rounded-full text-[10px]"
    >
      Inactive
    </Badge>
  );
};

export default TreatmentInactiveBadge;
