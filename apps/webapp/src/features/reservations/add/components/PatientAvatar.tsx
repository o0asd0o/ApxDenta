import { Avatar, AvatarFallback, AvatarImage } from '@repo/ui/components';
import React from 'react';

import { getInitials } from '@/lib/utils';

import type { Patient } from '../../components/types';

type Props = {
  patient: Patient;
  className?: string;
};

const PatientAvatar: React.FC<Props> = ({ patient, className }) => {
  return (
    <Avatar className={className ?? 'size-7'}>
      <AvatarImage src={patient.avatar} alt={patient.name} />
      <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
        {getInitials(patient.name)}
      </AvatarFallback>
    </Avatar>
  );
};

export default PatientAvatar;
