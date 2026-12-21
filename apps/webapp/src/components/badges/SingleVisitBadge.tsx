import { Badge } from '@repo/ui/components';
import React from 'react';

const SingleVisitBadge: React.FC = () => {
  return (
    <Badge
      variant="default"
      className="bg-cyan-100 text-cyan-700 uppercase rounded-full text-[10px]"
    >
      Single Visit
    </Badge>
  );
};

export default SingleVisitBadge;
