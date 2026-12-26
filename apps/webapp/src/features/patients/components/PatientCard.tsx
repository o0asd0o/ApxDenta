import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Card,
  Separator,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import { CalendarCheck, Mail, MapPin, Phone, Stethoscope } from 'lucide-react';
import React from 'react';

import { formatDate } from '@/lib/utils';

import { RenderPatientActions } from '../__renderers';
import type { PatientColumnType, PatientScope } from '../__types';
import PatientSafetyBadges from './PatientSafetyBadges';

type Props = {
  patient: PatientColumnType;
  scope?: PatientScope;
};

const PatientCard: React.FC<Props> = ({ patient, scope = 'all' }) => {
  const initials = [patient.firstName?.[0], patient.lastName?.[0]]
    .filter(Boolean)
    .join('')
    .toUpperCase();

  const fullName = `${patient.firstName} ${patient.lastName}`;

  return (
    <Card className="relative overflow-hidden bg-white border border-gray-200 hover:shadow-lg hover:border-gray-300 transition-all duration-200 py-0 gap-2">
      <div className="h-1.5 bg-gray-200" />

      <div className="absolute top-3 right-3 z-10">
        <RenderPatientActions
          patientId={patient.id}
          name={fullName}
          original={patient}
        />
      </div>

      <div className="flex items-center gap-3 p-4 pb-3">
        <Avatar className="size-14 ring-2 ring-offset-2 ring-primary-100">
          <AvatarImage
            src={`${import.meta.env.VITE_PUBLIC_CDN_URL}${patient.avatar?.url}`}
            alt={initials}
          />
          <AvatarFallback className="bg-gradient-to-br from-primary-500 to-primary-600 text-white font-semibold text-lg">
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-base leading-tight truncate pr-2">
            <Link
              to="/patients/$patientId"
              params={{ patientId: patient.id }}
              className="hover:text-primary"
            >
              {fullName}
            </Link>
          </h3>
          <div className="flex items-center gap-0 mt-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <a
                  href={`mailto:${patient.email}`}
                  className="p-1 rounded-full hover:bg-primary-50 transition-colors"
                >
                  <Mail className="size-3.5 text-primary-600" />
                </a>
              </TooltipTrigger>
              <TooltipContent side="bottom">{patient.email}</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <a
                  href={`tel:${patient.phoneNumber}`}
                  className="p-1 rounded-full hover:bg-primary-50 transition-colors"
                >
                  <Phone className="size-3.5 text-primary-600" />
                </a>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                {patient.phoneNumber}
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>

      <Separator />

      <div className="p-4 pt-3 space-y-3">
        <PatientSafetyBadges
          allergies={patient.safetyAlerts?.allergies}
          particularSickness={patient.safetyAlerts?.particularSickness}
          compact
        />

        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
          <div className="flex items-center gap-1.5 text-gray-600">
            <Phone className="size-3.5 text-gray-400" />
            <span>{patient.phoneNumber}</span>
          </div>
          <div className="flex items-center gap-1.5 text-gray-600 min-w-0">
            <Mail className="size-3.5 text-gray-400 flex-shrink-0" />
            <span className="truncate">{patient.email}</span>
          </div>
        </div>

        {patient.address && (
          <div className="flex items-start gap-1.5 text-xs text-gray-600">
            <MapPin className="size-3.5 text-gray-400 flex-shrink-0 mt-0.5" />
            <span className="line-clamp-2">{patient.address}</span>
          </div>
        )}

        <Separator />

        {scope === 'mine' ? (
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Last Visit</span>
              <span className="font-medium text-gray-900">
                {patient.lastVisit
                  ? formatDate(patient.lastVisit)
                  : 'No visits'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Next Appointment</span>
              <span className="font-medium text-blue-600">
                {patient.nextAppointment
                  ? formatDate(patient.nextAppointment)
                  : '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Treatments</span>
              <span className="font-medium text-gray-900">
                {patient.completedTreatments ?? 0} /{' '}
                {patient.totalTreatments ?? 0}
              </span>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-lg p-2.5 border border-gray-100">
              <div className="flex items-center gap-1.5 text-[10px] text-primary-600 uppercase font-semibold mb-1">
                <CalendarCheck className="size-3" />
                Last Visit
              </div>
              <div className="text-xs font-medium text-gray-900">
                {patient.lastReservation ? (
                  formatDate(patient.lastReservation.createdAt)
                ) : (
                  <span className="text-gray-400 font-normal">
                    No visits yet
                  </span>
                )}
              </div>
            </div>

            <div className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-lg p-2.5 border border-gray-100">
              <div className="flex items-center gap-1.5 text-[10px] text-primary-600 uppercase font-semibold mb-1">
                <Stethoscope className="size-3" />
                Treatment
              </div>
              <div className="text-xs font-medium text-gray-900 truncate">
                {patient.lastTreatment ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="cursor-default">
                        {patient.lastTreatment.name}
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      {patient.lastTreatment.name}
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  <span className="text-gray-400 font-normal">None</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

export default PatientCard;
