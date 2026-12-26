import { Avatar, AvatarFallback, AvatarImage } from '@repo/ui/components';
import React from 'react';

import { cn } from '@/lib/utils';

import type { Doctor } from './types';
import { getInitials } from './weekViewHelpers';

type Props = {
  doctors: Doctor[];
};

const WeekViewDoctorHeader: React.FC<Props> = ({ doctors }) => {
  const singleDoctor = doctors.length === 1;

  return (
    <div className="sticky top-0 z-20 flex border-b bg-white">
      <div className="sticky left-0 z-10 w-16 sm:w-24 shrink-0 border-r bg-gray-50 p-2 sm:p-3">
        <span className="text-xs text-gray-500 font-medium">Date</span>
      </div>

      {doctors.map((doctor) => (
        <div
          key={doctor.id}
          className={cn(
            'border-r last:border-r-0 p-3',
            singleDoctor
              ? 'min-w-0 flex-1 sm:w-[340px] sm:flex-none'
              : 'w-[280px] sm:w-[340px] shrink-0',
            !doctor.isAvailable && 'bg-gray-50/50',
          )}
        >
          <div className="flex min-w-0 items-center gap-2">
            <Avatar className="size-8 shrink-0">
              <AvatarImage
                src={doctor.avatar}
                alt={`${doctor.firstName} ${doctor.lastName}`}
              />
              <AvatarFallback className="bg-primary/10 text-primary text-xs">
                {getInitials(`${doctor.firstName} ${doctor.lastName}`)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-medium text-sm text-gray-900">
                Drg {doctor.firstName} {doctor.lastName}
              </p>
              <p className="truncate text-xs text-gray-500">
                {doctor.position}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default WeekViewDoctorHeader;
