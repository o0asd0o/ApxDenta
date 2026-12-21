import { Badge } from '@repo/ui/components';
import React from 'react';

const PartTimeBadge: React.FC = () => {
  return (
    <Badge
      variant="default"
      className="bg-orange-100 text-orange-400 uppercase rounded-full text-[10px]"
    >
      Part-Time
    </Badge>
  );
};

export default PartTimeBadge;
