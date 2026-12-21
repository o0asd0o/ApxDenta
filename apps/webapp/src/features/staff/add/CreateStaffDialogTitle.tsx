import type { StaffType } from '@repo/domain/db';
import React from 'react';

import DoctorSeeder from '@/components/@seeders/DoctorSeeder';
import GenStaffSSeeder from '@/components/@seeders/GenStaffSeeder';

type Props = {
  type: StaffType;
  staffLabel: string;
};

const CreateStaffDialogTitle: React.FC<Props> = ({ type, staffLabel }) => {
  return (
    <span className="inline-flex">
      <span>Add new {staffLabel}</span>
      <>
        {type === 'DOCTOR' && <DoctorSeeder />}
        {type === 'STAFF' && <GenStaffSSeeder />}
      </>
    </span>
  );
};

export default CreateStaffDialogTitle;
