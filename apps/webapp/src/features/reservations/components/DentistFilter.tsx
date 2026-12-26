import { Avatar, AvatarFallback, AvatarImage } from '@repo/ui/components';
import { Stethoscope } from 'lucide-react';
import React from 'react';

import { Combobox } from '@/components/Combobox';
import { useIsMobile } from '@/hooks/use-mobile';
import { getInitials } from '@/lib/utils';

import type { Doctor } from './types';

type Props = {
  doctors: Doctor[];
  myId?: string | null;
  selectedDoctorId: string;
  onDoctorChange: (doctorId: string) => void;
};

const allDentists = {
  value: 'all',
  labelRaw: 'All Dentists',
  triggerLabel: (
    <span className="flex items-center gap-1.5">
      <Stethoscope className="size-4 text-gray-500" />
      All Dentists
    </span>
  ),
  label: (
    <span className="flex items-center gap-3 font-semibold">
      <span className="grid size-10 place-items-center rounded-full bg-gray-100">
        <Stethoscope className="size-5 text-gray-600" />
      </span>
      All Dentists
    </span>
  ),
};

const dentistOption = (doctor: Doctor, mine: boolean) => {
  const name = mine
    ? 'My Schedule'
    : `Drg ${doctor.firstName} ${doctor.lastName}`;

  const specialty = doctor.specialty || doctor.position;

  const avatar = (
    <Avatar aria-hidden="true" className="size-10">
      <AvatarImage src={doctor.avatar} alt="" />
      <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
        {getInitials(doctor.firstName, doctor.lastName)}
      </AvatarFallback>
    </Avatar>
  );

  return {
    value: doctor.id,
    labelRaw: name,
    keywords: [specialty],
    triggerLabel: (
      <span className="@container flex min-w-0 flex-1 items-center gap-2 [&_[data-slot=avatar]]:size-6">
        {avatar}
        <span className="truncate" title={name}>
          <span className="hidden @[11rem]:inline">{name}</span>
          <span className="@[11rem]:hidden">
            {mine
              ? 'My Schedule'
              : doctor.firstName[0] + '. ' + doctor.lastName}
          </span>
        </span>
      </span>
    ),
    label: (
      <span className="flex items-center gap-3">
        {avatar}
        <span className="min-w-0 wrap-anywhere">
          <span className="block font-semibold text-gray-900">{name}</span>
          <span className="block text-sm text-gray-600 md:text-xs">
            {specialty}
          </span>
        </span>
      </span>
    ),
  };
};

const filterDentist = (
  _value: string,
  search: string,
  keywords: string[] = [],
) => {
  const text = keywords.join(' ').toLowerCase();
  const terms = search.trim().toLowerCase().split(/\s+/);

  return terms.every((term) => text.includes(term)) ? 1 : 0;
};

const DentistFilter: React.FC<Props> = ({
  doctors,
  myId,
  selectedDoctorId,
  onDoctorChange,
}) => {
  const isMobile = useIsMobile();

  const items = React.useMemo(
    () => [
      allDentists,
      ...doctors.map((doctor) => dentistOption(doctor, doctor.id === myId)),
    ],
    [doctors, myId],
  );

  const selected = items.find((item) => item.value === selectedDoctorId);

  return (
    <Combobox
      aria-label={`Dentist, ${selected?.labelRaw ?? 'Select dentist'}`}
      items={items}
      filter={filterDentist}
      value={selectedDoctorId}
      onChange={onDoctorChange}
      placeholder="Select dentist"
      searchPlaceholder="Search by name or specialty"
      emptyText="No dentists found."
      dialogTitle={isMobile ? 'Select dentist' : undefined}
      className="h-9 w-56 gap-1.5 px-2.5 max-md:min-w-36 max-md:flex-1"
      popoverClassName="w-88 [&_[cmdk-root]]:max-h-(--radix-popover-content-available-height) [&_[cmdk-list]]:max-h-96"
      itemClassName="rounded-lg px-3 py-3 data-[selected=true]:bg-primary/10 md:py-2"
      checkClassName="size-5 text-primary"
    />
  );
};

export default DentistFilter;
