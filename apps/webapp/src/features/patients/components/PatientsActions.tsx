import type React from 'react';

import type { PaginationState } from '@/components/__types';
import ListLayoutTabs from '@/components/ListLayoutTabs';
import { cn } from '@/lib/utils';

import { CreatePatientProvider } from '../add/context/CreatePatientProvider';
import CreatePatient from '../add/CreatePatient';

type Props = {
  className?: string;
  layoutTab: 'card' | 'list';
  setLayoutTab: (value: 'card' | 'list') => void;
  setPagination: React.Dispatch<React.SetStateAction<PaginationState>>;
  isActive?: boolean;
};

const PatientsActions: React.FC<Props> = ({
  className,
  layoutTab,
  setLayoutTab,
  setPagination,
  isActive = true,
}) => {
  return (
    <div className={cn('items-center gap-2', className)}>
      <ListLayoutTabs
        ariaLabel="Patient view layout"
        layoutTab={layoutTab}
        setLayoutTab={setLayoutTab}
        setPagination={setPagination}
      />
      {isActive && (
        <CreatePatientProvider>
          <CreatePatient />
        </CreatePatientProvider>
      )}
    </div>
  );
};

export default PatientsActions;
