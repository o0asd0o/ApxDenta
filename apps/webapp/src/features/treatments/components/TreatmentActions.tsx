import React from 'react';

import ListLayoutTabs from '@/components/ListLayoutTabs';
import { cn } from '@/lib/utils';

import CreateTreatment from '../add/CreateTreatment';

type Props = {
  className?: string;
  status: 'ACTIVE' | 'INACTIVE';
  layoutTab: 'card' | 'list';
  setLayoutTab: (value: 'card' | 'list') => void;
  setPagination: React.Dispatch<
    React.SetStateAction<{ current: number; pageSize: number }>
  >;
  canManage: boolean;
};

const TreatmentActions: React.FC<Props> = ({
  layoutTab,
  setLayoutTab,
  setPagination,
  status,
  className,
  canManage,
}) => {
  return (
    <div className={cn('items-center gap-2', className)}>
      <ListLayoutTabs
        ariaLabel="Treatment view layout"
        layoutTab={layoutTab}
        setLayoutTab={setLayoutTab}
        setPagination={setPagination}
      />
      {status === 'ACTIVE' && canManage && <CreateTreatment />}
    </div>
  );
};

export default TreatmentActions;
