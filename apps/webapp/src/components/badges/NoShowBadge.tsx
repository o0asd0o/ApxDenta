import { Badge } from '@repo/ui/components';
import React from 'react';

const NoShowBadge: React.FC = () => {
  return (
    <Badge
      variant="default"
      className="bg-gray-100 text-gray-600 uppercase rounded-full text-[10px]"
    >
      No Show
    </Badge>
  );
};

export default NoShowBadge;
