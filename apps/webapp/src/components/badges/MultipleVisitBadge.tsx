import { Badge } from '@repo/ui/components';
import React from 'react';

const MultipleVisitBadge: React.FC = () => {
  return (
    <Badge
      variant="default"
      className="bg-purple-100 text-purple-700 uppercase rounded-full text-[10px]"
    >
      Multiple Visit
    </Badge>
  );
};

export default MultipleVisitBadge;
