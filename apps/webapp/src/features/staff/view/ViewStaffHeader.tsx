import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  V2,
} from '@repo/ui/components';
import { Link, useNavigate } from '@tanstack/react-router';
import { ArchiveIcon, EditIcon, MoreVertical, PlusIcon } from 'lucide-react';
import React from 'react';

import { EMPLOYEE_STATUS } from '../__helpers';
import type { StaffColumnType } from '../__types';
import {
  buildArchiveStaff,
  type ViewStaffDetails,
} from './__view-staff-helpers';

type Props = {
  name: string;
  profile: string;
  staff: ViewStaffDetails;
  staffId: string;
  isMobile: boolean;
  onShowUpdateModal?: (param: { staffId: string; name: string }) => void;
  onShowArchiveModal?: (params: StaffColumnType, callback?: () => void) => void;
  onArchiveSuccess: () => void;
};

const ViewStaffHeader: React.FC<Props> = ({
  name,
  profile,
  staff,
  staffId,
  isMobile,
  onShowUpdateModal,
  onShowArchiveModal,
  onArchiveSuccess,
}) => {
  const navigate = useNavigate();

  const reservationSearch =
    staff.type === 'DOCTOR' ? { doctorId: staffId } : {};

  const isUnavailableDoctor =
    staff.type === 'DOCTOR' &&
    Boolean(staff.status && staff.status !== 'ACTIVE');

  const statusLabel = isUnavailableDoctor
    ? EMPLOYEE_STATUS.find((item) => item.value === staff.status)?.label
    : undefined;

  const unavailableTitle = statusLabel
    ? `Cannot create appointment for ${statusLabel.toLowerCase()} doctor`
    : undefined;

  return (
    <>
      <div className="flex px-5 py-3 border-b">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/staff-list">Staff List</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Staff Details</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <div className="p-5">
        <div className="flex justify-between">
          <div className="flex gap-3">
            <Avatar className="size-20">
              <AvatarImage
                src={`${import.meta.env.VITE_PUBLIC_CDN_URL}${profile}`}
                alt={name.substring(0, 2)}
              />
              <AvatarFallback className="bg-amber-500 text-white font-semibold">
                {[name.split(' ')[0][0], name.split(' ')[1][0]]
                  .join('')
                  .toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex gap-1 flex-col">
              <span className="text-xl font-semibold">{name}</span>
              <span className="text-gray-600 text-base capitalize">
                {staff.specialist?.title || 'General Staff'}{' '}
                {staff.specialist?.title && (
                  <span className="text-xs text-muted-foreground">
                    ({staff.specialist?.code})
                  </span>
                )}
              </span>
            </div>
          </div>
          <div className="flex gap-2 items-start">
            {!isMobile &&
              (isUnavailableDoctor ? (
                <Button
                  variant="primary"
                  className="gap-2"
                  disabled
                  title={unavailableTitle}
                >
                  <PlusIcon className="size-5" />
                  Create appointment
                </Button>
              ) : (
                <Button variant="primary" className="gap-2" asChild>
                  <Link to="/reservations" search={reservationSearch}>
                    <PlusIcon className="size-5" />
                    Create appointment
                  </Link>
                </Button>
              ))}
            <V2.DropdownMenu modal={false}>
              <V2.DropdownMenuTrigger asChild>
                <Button variant="outline" className="h-[38px] w-10 p-0">
                  <span className="sr-only">Open menu</span>
                  <MoreVertical className="size-5" />
                </Button>
              </V2.DropdownMenuTrigger>
              <V2.DropdownMenuContent className="min-w-36">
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
          </div>
        </div>
      </div>
    </>
  );
};

export default ViewStaffHeader;
