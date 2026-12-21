import { Badge } from '@repo/ui/components';
import React from 'react';

const ScheduledBadge: React.FC = () => {
  return (
    <Badge
      variant="outline"
      className=" bg-blue-100 text-blue-600 uppercase rounded-full text-[10px]"
    >
      Scheduled
    </Badge>
  );
};

export default ScheduledBadge;
