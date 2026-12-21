import { Badge } from '@repo/ui/components';
import React from 'react';

const NewBadge: React.FC = () => {
  return (
    <Badge
      variant="default"
      className="bg-blue-100 text-blue-600 uppercase rounded-full text-[10px]"
    >
      New
    </Badge>
  );
};

export default NewBadge;
