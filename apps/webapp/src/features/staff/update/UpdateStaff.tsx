import type { StaffType } from '@repo/domain/db';
import { cn } from '@repo/ui/lib/utils';
import React from 'react';
import { toast } from 'sonner';

import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import {
  List,
  ListItem,
  Root,
  TabContent,
} from '@/components/tabs/NavigationTabs';

import { useUpdateModalVisibility } from '../__common/context/context';
import { STAFF_FORMS } from '../add/context/context';
import UpdateStaffServices from './forms/UpdateAssignServices';
import { UpdateDaysOff } from './forms/UpdateDaysOff';
import UpdateStaffInfo from './forms/UpdateStaffInfo';
import UpdateWorkingHours from './forms/UpdateWorkingHours';

type Props = {
  type?: StaffType;
};

const UpdateStaff: React.FC<Props> = ({ type = 'DOCTOR' }) => {
  const [open, setOpen] = useUpdateModalVisibility();

  return (
    <DialogDrawer open={open} setOpen={setOpen} title="Update staff" rawBody>
      <div className={cn('grid gap-2 overflow-y-hidden h-full')}>
        <div className="flex flex-col overflow-y-hidden h-full">
          <Root defaultValue={STAFF_FORMS[0].id}>
            <List className="w-fit">
              {STAFF_FORMS.map((form) => (
                <ListItem key={form.id} value={form.id}>
                  <div className="inline-flex gap-2 items-center whitespace-nowrap">
                    <span className=" [&>svg]:size-3.5">{form.icon}</span>
                    <span className="text-sm">{form.label}</span>
                  </div>
                </ListItem>
              ))}
            </List>
            <TabContent
              value="staffInfo"
              className="flex flex-col p-0 h-[calc(100%_-_46px)]"
            >
              <UpdateStaffInfo
                type={type}
                onSubmitted={() => {
                  toast.success('Staff updated successfully');
                  setOpen(false);
                }}
              />
            </TabContent>
            <TabContent
              value="assignedServices"
              className="flex flex-col p-0 h-[calc(100%_-_46px)]"
            >
              <UpdateStaffServices
                onSubmitted={() => {
                  toast.success('Staff updated successfully');
                  setOpen(false);
                }}
              />
            </TabContent>
            <TabContent
              value="workingHours"
              className="flex flex-col p-0 h-[calc(100%_-_46px)]"
            >
              <UpdateWorkingHours
                onSubmitted={() => {
                  toast.success('Staff updated successfully');
                  setOpen(false);
                }}
              />
            </TabContent>

            <TabContent
              value="dayOffs"
              className="flex flex-col p-0 h-[calc(100%_-_46px)]"
            >
              <UpdateDaysOff
                onSubmitted={() => {
                  toast.success('Staff updated successfully');
                  setOpen(false);
                }}
              />
            </TabContent>
          </Root>
        </div>
      </div>
    </DialogDrawer>
  );
};

export default UpdateStaff;
