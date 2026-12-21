'use client';

import type React from 'react';
import type { ReactNode } from 'react';

type Props = {
  label: string;
  children: ReactNode;
};

const Detail: React.FC<Props> = ({ label, children }) => {
  return (
    <div className="grid grid-cols-[min(34%,8rem)_1fr] items-baseline gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="whitespace-pre-wrap">{children}</dd>
    </div>
  );
};

export default Detail;
