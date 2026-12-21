import { Badge } from '@repo/ui/components';
import React from 'react';

const StaffSuspendedBadge: React.FC = () => {
  return (
    <Badge
      variant="default"
      className="bg-purple-100 text-purple-600 uppercase rounded-full text-[10px]"
    >
      Suspended
    </Badge>
  );
};

export default StaffSuspendedBadge;
