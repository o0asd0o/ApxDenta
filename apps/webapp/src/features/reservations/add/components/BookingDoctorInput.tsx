import type React from 'react';

import { Combobox } from '@/components/Combobox';
import { useIsMobile } from '@/hooks/use-mobile';

import type { Doctor } from '../../components/types';

type Props = {
  value: string;
  doctors: Doctor[];
  onDoctorChange: (doctor: Doctor) => void;
};

const BookingDoctorInput: React.FC<Props> = ({
  value,
  doctors,
  onDoctorChange,
}) => {
  const mobile = useIsMobile();

  return (
    <Combobox
      aria-label="Dentist"
      value={value}
      dialogTitle={mobile ? 'Select dentist' : undefined}
      items={doctors.map((doctor) => ({
        value: doctor.id,
        labelRaw: doctor.firstName + ' ' + doctor.lastName,
        label: 'Dr. ' + doctor.firstName + ' ' + doctor.lastName,
      }))}
      onChange={(id) => {
        const doctor = doctors.find((item) => item.id === id);

        if (doctor && id !== value) onDoctorChange(doctor);
      }}
    />
  );
};

export default BookingDoctorInput;
