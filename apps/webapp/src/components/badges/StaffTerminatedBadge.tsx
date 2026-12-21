import { Badge } from '@repo/ui/components';
import React from 'react';

const StaffTerminatedBadge: React.FC = () => {
  return (
    <Badge
      variant="default"
      className="bg-red-100 text-red-600 uppercase rounded-full text-[10px]"
    >
      Terminated
    </Badge>
  );
};

export default StaffTerminatedBadge;
