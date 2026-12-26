import { Button, V2 } from '@repo/ui/components';
import { useNavigate } from '@tanstack/react-router';
import {
  ArchiveIcon,
  EditIcon,
  Link2Icon,
  MailIcon,
  MoreVertical,
  PlusIcon,
} from 'lucide-react';
import React from 'react';

import { canInviteStaff } from '../__helpers';
import type { StaffColumnType } from '../__types';
import {
  buildArchiveStaff,
  type ViewStaffDetails,
} from './__view-staff-helpers';

type Props = {
  name: string;
  staff: ViewStaffDetails;
  staffId: string;
  isMobile: boolean;
  isUnavailableDoctor: boolean;
  statusLabel?: string;
  reservationSearch: { doctorId?: string };
  isInviteActionPending?: boolean;
  onShowUpdateModal?: (param: { staffId: string; name: string }) => void;
  onShowArchiveModal?: (params: StaffColumnType, callback?: () => void) => void;
  onResendInvitation?: (param: { staffId: string; name: string }) => void;
  onCopyInviteLink?: (param: { staffId: string; name: string }) => void;
  onArchiveSuccess: () => void;
};

const ViewStaffHeaderMenu: React.FC<Props> = ({
  name,
  staff,
  staffId,
  isMobile,
  isUnavailableDoctor,
  statusLabel,
  reservationSearch,
  isInviteActionPending = false,
  onShowUpdateModal,
  onShowArchiveModal,
  onResendInvitation,
  onCopyInviteLink,
  onArchiveSuccess,
}) => {
  const navigate = useNavigate();
  const showInviteActions = canInviteStaff(staff);

  return (
    <V2.DropdownMenu modal={false}>
      <V2.DropdownMenuTrigger asChild>
        <Button variant="outline" className="h-[38px] w-10 p-0">
          <span className="sr-only">Open menu</span>
          <MoreVertical className="size-5" />
        </Button>
      </V2.DropdownMenuTrigger>
      <V2.DropdownMenuContent className="min-w-44">
        <V2.DropdownMenuLabel>Actions</V2.DropdownMenuLabel>
        <V2.DropdownMenuGroup>
          {isMobile && (
            <V2.DropdownMenuItem
              disabled={isUnavailableDoctor}
              hint={statusLabel}
              onSelect={() => {
                if (isUnavailableDoctor) return;

                void navigate({
                  to: '/reservations',
                  search: reservationSearch,
                });
              }}
            >
              <span className="flex items-center gap-x-2">
                <PlusIcon className="size-5 text-inherit" />
                <span>Create appointment</span>
              </span>
            </V2.DropdownMenuItem>
          )}
          <V2.DropdownMenuItem
            onClick={() => onShowUpdateModal?.({ staffId, name })}
          >
            <span className="flex items-center gap-x-2">
              <EditIcon className="size-4 text-inherit" />
              <span>Update staff</span>
            </span>
          </V2.DropdownMenuItem>
          {showInviteActions && (
            <>
              <V2.DropdownMenuItem
                disabled={isInviteActionPending}
                onSelect={() => onResendInvitation?.({ staffId, name })}
              >
                <span className="flex items-center gap-x-2">
                  <MailIcon className="size-4 text-inherit" />
                  <span>Resend invitation</span>
                </span>
              </V2.DropdownMenuItem>
              <V2.DropdownMenuItem
                disabled={isInviteActionPending}
                onSelect={() => onCopyInviteLink?.({ staffId, name })}
              >
                <span className="flex items-center gap-x-2">
                  <Link2Icon className="size-4 text-inherit" />
                  <span>Copy invite link</span>
                </span>
              </V2.DropdownMenuItem>
            </>
          )}
          <V2.DropdownMenuItem
            onClick={() =>
              onShowArchiveModal?.(
                buildArchiveStaff(staffId, staff),
                onArchiveSuccess,
              )
            }
          >
            <span className="flex items-center gap-x-2 text-red-500">
              <ArchiveIcon className="size-4 text-inherit" />
              <span>Archive staff</span>
            </span>
          </V2.DropdownMenuItem>
        </V2.DropdownMenuGroup>
      </V2.DropdownMenuContent>
    </V2.DropdownMenu>
  );
};

export default ViewStaffHeaderMenu;
