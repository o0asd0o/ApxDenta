import { Badge } from '@repo/ui/components';
import React from 'react';

const InProgressBadge: React.FC = () => {
  return (
    <Badge
      variant="default"
      className="bg-yellow-100 text-yellow-800 uppercase rounded-full text-[10px]"
    >
      In Progress
    </Badge>
  );
};

export default InProgressBadge;
