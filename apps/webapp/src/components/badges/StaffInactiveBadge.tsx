import { Badge } from '@repo/ui/components';
import React from 'react';

const StaffInactiveBadge: React.FC = () => {
  return (
    <Badge variant="outline" className="uppercase rounded-full text-[10px]">
      Inactive
    </Badge>
  );
};

export default StaffInactiveBadge;
