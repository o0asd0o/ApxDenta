import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components';
import { Stethoscope } from 'lucide-react';
import type React from 'react';

import type { Doctor } from './types';

type Props = {
  doctors: Doctor[];
  selectedDoctorId: string;
  onDoctorChange: (doctorId: string) => void;
};

const DentistFilter: React.FC<Props> = ({
  doctors,
  selectedDoctorId,
  onDoctorChange,
}) => (
  <Select value={selectedDoctorId} onValueChange={onDoctorChange}>
    <SelectTrigger
      aria-label="Dentist"
      className="h-9 w-[180px] text-sm"
      icon={<Stethoscope className="size-4 shrink-0 text-gray-500" />}
    >
      <SelectValue placeholder="All Dentists" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="all">All Dentists</SelectItem>
      {doctors.map((doctor) => (
        <SelectItem key={doctor.id} value={doctor.id}>
          Drg {doctor.firstName} {doctor.lastName}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);

export default DentistFilter;
