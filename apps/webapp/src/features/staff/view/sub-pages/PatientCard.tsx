import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Card,
  CardContent,
} from '@repo/ui/components';
import { Mail, Phone } from 'lucide-react';
import React from 'react';

import {
  formatDate,
  getInitials,
  type Patient,
  PATIENT_STATUS_COLORS,
} from './__columns';

type Props = {
  patient: Patient;
};

const PatientCard: React.FC<Props> = ({ patient }) => {
  const patientName = `${patient.firstName} ${patient.lastName}`;

  return (
    <Card className="py-0">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <Avatar className="size-12">
              <AvatarImage
                src={
                  patient.avatar?.url
                    ? `${import.meta.env.VITE_PUBLIC_CDN_URL}${patient.avatar.url}`
                    : undefined
                }
                alt={patientName}
              />
              <AvatarFallback className="bg-primary/10 text-primary">
                {getInitials(patient.firstName, patient.lastName)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{patientName}</p>
              <p className="text-xs text-muted-foreground">
                {patient.totalTreatments} treatments
              </p>
            </div>
          </div>
          <Badge
            variant="outline"
            className={PATIENT_STATUS_COLORS[patient.status]}
          >
            {patient.status}
          </Badge>
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Mail className="size-4" />
              <span>{patient.email}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Phone className="size-4" />
              <span>{patient.phoneNumber}</span>
            </div>
          </div>

          <div className="pt-3 border-t space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Last Visit:</span>
              <span className="font-medium">
                {formatDate(patient.lastVisit) || '-'}
              </span>
            </div>
            {patient.nextAppointment && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Next Appointment:</span>
                <span className="font-medium text-blue-600">
                  {formatDate(patient.nextAppointment)}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Progress:</span>
              <span className="font-medium">
                {patient.completedTreatments} / {patient.totalTreatments}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PatientCard;
