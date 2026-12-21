import { Badge } from '@repo/ui/components';
import React from 'react';

const StaffExpiredBadge: React.FC = () => {
  return (
    <Badge
      variant="default"
      className="bg-yellow-100 text-yellow-600 uppercase rounded-full text-[10px]"
    >
      Expired
    </Badge>
  );
};

export default StaffExpiredBadge;
