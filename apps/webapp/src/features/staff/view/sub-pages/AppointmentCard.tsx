import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Card,
  CardContent,
} from '@repo/ui/components';
import { Calendar } from 'lucide-react';
import React from 'react';

import DateDisplay from '@/components/DateDisplay';

import {
  APPOINTMENT_STATUS_COLORS,
  type Appointment,
  getInitials,
} from './__columns';

type Props = {
  appointment: Appointment;
};

const formatDuration = (minutes: number) => {
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }

  return `${minutes} min`;
};

const AppointmentCard: React.FC<Props> = ({ appointment }) => {
  const patientName = `${appointment.patientFirstName} ${appointment.patientLastName}`;

  return (
    <Card className="py-0">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <Avatar className="size-12">
              <AvatarImage
                src={
                  appointment.patientAvatar?.url
                    ? `${import.meta.env.VITE_PUBLIC_CDN_URL}${appointment.patientAvatar.url}`
                    : undefined
                }
                alt={patientName}
              />
              <AvatarFallback className="bg-primary/10 text-primary">
                {getInitials(
                  appointment.patientFirstName,
                  appointment.patientLastName,
                )}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{patientName}</p>
              <p className="text-sm text-muted-foreground">
                {appointment.treatmentName}
              </p>
            </div>
          </div>
          <Badge
            variant="outline"
            className={APPOINTMENT_STATUS_COLORS[appointment.status]}
          >
            {appointment.status}
          </Badge>
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="size-4" />
            <DateDisplay
              date={new Date(appointment.startTime)}
              type="medium"
              includeTime
            />
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <span className="font-medium text-foreground">Duration:</span>
            <span>{formatDuration(appointment.duration)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AppointmentCard;
