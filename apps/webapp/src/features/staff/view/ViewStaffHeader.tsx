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
} from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import { PlusIcon } from 'lucide-react';
import React from 'react';

import { EMPLOYEE_STATUS, getStaffRoleLabel } from '../__helpers';
import type { StaffColumnType } from '../__types';
import type { ViewStaffDetails } from './__view-staff-helpers';
import ViewStaffHeaderMenu from './ViewStaffHeaderMenu';

type Props = {
  name: string;
  profile: string;
  staff: ViewStaffDetails;
  staffId: string;
  isMobile: boolean;
  isInviteActionPending?: boolean;
  onShowUpdateModal?: (param: { staffId: string; name: string }) => void;
  onShowArchiveModal?: (params: StaffColumnType, callback?: () => void) => void;
  onResendInvitation?: (param: { staffId: string; name: string }) => void;
  onCopyInviteLink?: (param: { staffId: string; name: string }) => void;
  onArchiveSuccess: () => void;
};

const ViewStaffHeader: React.FC<Props> = ({
  name,
  profile,
  staff,
  staffId,
  isMobile,
  isInviteActionPending,
  onShowUpdateModal,
  onShowArchiveModal,
  onResendInvitation,
  onCopyInviteLink,
  onArchiveSuccess,
}) => {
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
                {getStaffRoleLabel(staff)}{' '}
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
            <ViewStaffHeaderMenu
              name={name}
              staff={staff}
              staffId={staffId}
              isMobile={isMobile}
              isUnavailableDoctor={isUnavailableDoctor}
              statusLabel={statusLabel}
              reservationSearch={reservationSearch}
              isInviteActionPending={isInviteActionPending}
              onShowUpdateModal={onShowUpdateModal}
              onShowArchiveModal={onShowArchiveModal}
              onResendInvitation={onResendInvitation}
              onCopyInviteLink={onCopyInviteLink}
              onArchiveSuccess={onArchiveSuccess}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default ViewStaffHeader;
