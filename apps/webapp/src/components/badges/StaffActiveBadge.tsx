import { Badge } from '@repo/ui/components';
import React from 'react';

const StaffActiveBadge: React.FC = () => {
  return (
    <Badge
      variant="default"
      className="bg-green-100 text-green-600 uppercase rounded-full text-[10px]"
    >
      Active
    </Badge>
  );
};

export default StaffActiveBadge;
