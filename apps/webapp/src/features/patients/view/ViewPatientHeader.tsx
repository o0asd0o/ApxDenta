import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
} from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import { CalendarPlus, Pencil } from 'lucide-react';
import type React from 'react';

import PortalAccessButton from '@/features/portal/PortalAccessButton';
import { PATIENT_STATUS_COLORS } from '@/features/staff/view/sub-pages/__helpers';
import { getInitials } from '@/lib/utils';

import PatientSafetyBadges from '../components/PatientSafetyBadges';
import type { Patient } from './__types';

type Props = {
  patient: Patient;
  name: string;
  allergies?: string[] | null;
  particularSickness?: string[] | null;
  onEdit: () => void;
};

const ViewPatientHeader: React.FC<Props> = ({
  patient,
  name,
  allergies,
  particularSickness,
  onEdit,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 px-5 pt-6 pb-4">
      <div className="flex items-center gap-4 min-w-0">
        <Avatar className="size-16">
          {patient.avatar && (
            <AvatarImage
              src={`${import.meta.env.VITE_PUBLIC_CDN_URL}${patient.avatar.url}`}
              alt=""
            />
          )}
          <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xl">
            {getInitials(patient.firstName, patient.lastName)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <h2 className="text-xl font-semibold break-words">{name}</h2>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground mt-1">
            <Badge
              variant="outline"
              className={PATIENT_STATUS_COLORS[patient.status]}
            >
              {patient.status}
            </Badge>
            <span>
              {patient.age} years old ·{' '}
              {patient.gender === 'FEMALE' ? 'Female' : 'Male'}
            </span>
          </div>
          <PatientSafetyBadges
            allergies={allergies}
            particularSickness={particularSickness}
            className="mt-2"
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <PortalAccessButton patient={patient} />
        <Button className="gap-2" asChild>
          <Link to="/reservations" search={{ patientId: patient.id }}>
            <CalendarPlus className="size-4" />
            Create Appointment
          </Link>
        </Button>
        <Button variant="outline" className="gap-2" onClick={onEdit}>
          <Pencil className="size-4" />
          <span>
            Edit<span className="hidden sm:inline"> Patient</span>
          </span>
        </Button>
      </div>
    </div>
  );
};

export default ViewPatientHeader;
