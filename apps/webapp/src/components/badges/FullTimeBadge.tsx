import { Badge } from '@repo/ui/components';
import React from 'react';

const FullTimeBadge: React.FC = () => {
  return (
    <Badge
      variant="default"
      className="bg-teal-100 text-teal-600 uppercase rounded-full text-[10px]"
    >
      Full-Time
    </Badge>
  );
};

export default FullTimeBadge;
