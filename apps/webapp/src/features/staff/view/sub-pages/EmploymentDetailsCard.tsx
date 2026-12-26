import { Card, CardContent, CardHeader } from '@repo/ui/components';
import { Briefcase } from 'lucide-react';
import React from 'react';

import {
  EMPLOYMENT_TYPE_BADGES,
  STAFF_STATUS_BADGES,
} from '@/constants/badges';

import { getStaffRoleLabel } from '../../__helpers';
import type { StaffData } from './__employee-data-types';

type Props = {
  staff: StaffData;
};

const EmploymentDetailsCard: React.FC<Props> = ({ staff }) => {
  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Briefcase className="size-5" />
          Employment Details
        </h3>
      </CardHeader>
      <CardContent className="">
        <div className="flex justify-between items-center py-3 border-b">
          <span className="text-sm text-muted-foreground">Employee ID</span>
          <span className="text-sm font-medium font-mono">
            {staff.id.slice(0, 8).toUpperCase()}
          </span>
        </div>
        <div className="flex justify-between items-center py-3 border-b">
          <span className="text-sm text-muted-foreground">Position</span>
          <span className="text-sm font-medium">
            {getStaffRoleLabel(staff)}
          </span>
        </div>
        <div className="flex justify-between items-center py-3 border-b">
          <span className="text-sm text-muted-foreground">Department</span>
          <span className="text-sm font-medium">
            {staff.specialist?.code || '-'}
          </span>
        </div>
        <div className="flex justify-between items-center py-3 border-b">
          <span className="text-sm text-muted-foreground">Hire Date</span>
          <span className="text-sm font-medium">
            {new Date(staff.createdAt).toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </span>
        </div>
        <div className="flex justify-between items-center py-3 border-b">
          <span className="text-sm text-muted-foreground">Employment Type</span>
          {EMPLOYMENT_TYPE_BADGES[staff.employmentType]}
        </div>
        <div className="flex justify-between items-center py-3">
          <span className="text-sm text-muted-foreground">Status</span>
          {STAFF_STATUS_BADGES[staff.status]}
        </div>
      </CardContent>
    </Card>
  );
};

export default EmploymentDetailsCard;
