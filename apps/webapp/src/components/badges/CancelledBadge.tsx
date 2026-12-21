import { Badge } from '@repo/ui/components';
import React from 'react';

const CancelledBadge: React.FC = () => {
  return (
    <Badge
      variant="default"
      className="bg-red-100 text-red-600 uppercase rounded-full text-[10px]"
    >
      Cancelled
    </Badge>
  );
};

export default CancelledBadge;
