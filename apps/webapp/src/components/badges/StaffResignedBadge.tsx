import { Badge } from '@repo/ui/components';
import React from 'react';

const StaffResignedBadge: React.FC = () => {
  return (
    <Badge
      variant="default"
      className="bg-orange-100 text-orange-600 uppercase rounded-full text-[10px]"
    >
      Resigned
    </Badge>
  );
};

export default StaffResignedBadge;
