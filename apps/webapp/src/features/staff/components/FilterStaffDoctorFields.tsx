import { produce } from 'immer';
import { ShieldPlus, Stethoscope } from 'lucide-react';
import React from 'react';

import MultiSelect from '@/components/MultiSelect';

import type { StaffFilterType } from '../__types';

type Props = {
  filters: StaffFilterType;
  setFilters: React.Dispatch<React.SetStateAction<StaffFilterType>>;
  assignedServicesList: { value: string; label: string }[];
  specialistRecordsList: { value: string; label: string }[];
  isLoadingAssignedServices: boolean;
  isLoadingSpecialistRecords: boolean;
};

const FilterStaffDoctorFields: React.FC<Props> = ({
  filters,
  setFilters,
  assignedServicesList,
  specialistRecordsList,
  isLoadingAssignedServices,
  isLoadingSpecialistRecords,
}) => {
  return (
    <>
      <div>
        <label
          htmlFor="assignedServices"
          className="flex text-[13px] items-center font-semibold text-gray-600 uppercase mb-3 gap-1.5"
        >
          <ShieldPlus className="size-4" />
          <span>Assigned Treatment</span>
        </label>
        <MultiSelect
          items={assignedServicesList}
          loading={isLoadingAssignedServices}
          onSelect={(value) => {
            setFilters(
              produce((draft) => {
                draft.assignedServices = [
                  ...(draft.assignedServices || []),
                  value,
                ];
              }),
            );
          }}
          onUnselect={(value) => {
            setFilters(
              produce((draft) => {
                draft.assignedServices = (draft.assignedServices || []).filter(
                  (v) => v !== value,
                );
              }),
            );
          }}
          selectedKeys={filters.assignedServices}
        />
      </div>
      <div>
        <label
          htmlFor="specialistRecord"
          className="flex text-[13px] items-center font-semibold text-gray-600 uppercase mb-3 gap-1.5"
        >
          <Stethoscope className="size-4" />
          <span>Specialist Record</span>
        </label>
        <MultiSelect
          items={specialistRecordsList}
          loading={isLoadingSpecialistRecords}
          onSelect={(value) => {
            setFilters(
              produce((draft) => {
                draft.specialists = [...(draft.specialists || []), value];
              }),
            );
          }}
          onUnselect={(value) => {
            setFilters(
              produce((draft) => {
                draft.specialists = (draft.specialists || []).filter(
                  (v) => v !== value,
                );
              }),
            );
          }}
          selectedKeys={filters.specialists}
        />
      </div>
    </>
  );
};

export default FilterStaffDoctorFields;
