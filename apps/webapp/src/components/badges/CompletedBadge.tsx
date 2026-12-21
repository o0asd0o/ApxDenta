import { Badge } from '@repo/ui/components';
import React from 'react';

const CompletedBadge: React.FC = () => {
  return (
    <Badge
      variant="default"
      className="bg-green-100 text-green-600 uppercase rounded-full text-[10px]"
    >
      Completed
    </Badge>
  );
};

export default CompletedBadge;
