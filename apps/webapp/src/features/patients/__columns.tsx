'use client';

import { Button, Checkbox } from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { Mail, MapPin, Phone } from 'lucide-react';

import DateDisplay from '@/components/DateDisplay';
import { PersonalInfo } from '@/components/PersonalInfo';
import { formatDate } from '@/lib/utils';

import { RenderPatientActions } from './__renderers';
import type { PatientColumnType, PatientScope } from './__types';
import PatientSafetyBadges from './components/PatientSafetyBadges';

export const getPatientColumns = (
  scope: PatientScope = 'all',
): ColumnDef<PatientColumnType>[] => {
  const scopeColumns: ColumnDef<PatientColumnType>[] =
    scope === 'mine'
      ? [
          {
            accessorKey: 'lastVisit',
            header: 'Last Visit',
            cell: ({ row }) => {
              const patient = row.original;

              return (
                <div className="text-sm">
                  {patient.lastVisit ? (
                    formatDate(patient.lastVisit)
                  ) : (
                    <span className="text-muted-foreground">No visits</span>
                  )}
                </div>
              );
            },
          },
          {
            accessorKey: 'nextAppointment',
            header: 'Next Appointment',
            cell: ({ row }) => {
              const patient = row.original;

              return patient.nextAppointment ? (
                <DateDisplay
                  date={new Date(patient.nextAppointment)}
                  type="medium"
                />
              ) : (
                <span className="text-sm text-muted-foreground">—</span>
              );
            },
          },
          {
            accessorKey: 'totalTreatments',
            header: 'Treatments',
            cell: ({ row }) => {
              const patient = row.original;

              return (
                <div className="text-sm">
                  <span className="font-medium">
                    {patient.completedTreatments ?? 0}
                  </span>
                  <span className="text-muted-foreground">
                    {' '}
                    / {patient.totalTreatments ?? 0}
                  </span>
                </div>
              );
            },
          },
        ]
      : [
          {
            accessorKey: 'createdAt',
            header: 'Date Registered',
            cell: ({ row }) => {
              const patient = row.original;

              return (
                <div className="text-sm">{formatDate(patient.createdAt)}</div>
              );
            },
          },
          {
            accessorKey: 'lastVisit',
            header: 'Last Visit',
            cell: ({ row }) => {
              const patient = row.original;

              return (
                <div className="text-sm">
                  {patient.lastReservation ? (
                    formatDate(patient.lastReservation.createdAt)
                  ) : (
                    <span className="text-muted-foreground">No visits</span>
                  )}
                </div>
              );
            },
          },
          {
            accessorKey: 'lastTreatment',
            header: 'Last Treatment',
            cell: ({ row }) => {
              const patient = row.original;

              return (
                <div className="text-sm">
                  {patient.lastTreatment ? (
                    <span className="font-medium">
                      {patient.lastTreatment.name}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">None</span>
                  )}
                </div>
              );
            },
          },
        ];

  return [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && 'indeterminate')
          }
          className="shadow-none size-4.5 rounded-sm"
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          className="shadow-none size-4.5 rounded-sm"
          aria-label="Select row"
        />
      ),
      enableHiding: false,
      size: 20,
    },
    {
      accessorKey: 'name',
      enableSorting: true,
      header: ({ column }) => {
        return (
          <Button
            className="text-grayish-blue uppercase text-xs p-1"
            variant="ghost"
            onClick={() => {
              column.toggleSorting(column.getIsSorted() === 'asc');
            }}
          >
            Patient Name
          </Button>
        );
      },
      cell: ({ row }) => {
        const patient = row.original;

        return (
          <div className="space-y-1">
            <Link
              to="/patients/$patientId"
              params={{ patientId: patient.id }}
              className="block hover:text-primary"
            >
              <PersonalInfo
                id={patient.id}
                profile={patient.avatar?.url || ''}
                name={`${patient.firstName} ${patient.lastName}`}
              />
            </Link>
            <PatientSafetyBadges
              allergies={patient.safetyAlerts?.allergies}
              particularSickness={patient.safetyAlerts?.particularSickness}
              compact
            />
          </div>
        );
      },
    },
    {
      accessorKey: 'phoneNumber',
      header: 'Phone',
      cell: ({ row }) => {
        const patient = row.original;

        return (
          <div className="flex items-center gap-2 text-sm">
            <Phone className="size-4 text-muted-foreground" />
            <span>{patient.phoneNumber}</span>
          </div>
        );
      },
    },
    {
      accessorKey: 'email',
      header: 'Email',
      cell: ({ row }) => {
        const patient = row.original;

        return (
          <div className="flex items-center gap-2 text-sm">
            <Mail className="size-4 text-muted-foreground" />
            <span className="truncate max-w-[200px]">{patient.email}</span>
          </div>
        );
      },
    },
    {
      accessorKey: 'address',
      header: 'Address',
      cell: ({ row }) => {
        const patient = row.original;

        return (
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="size-4 text-muted-foreground" />
            <span className="truncate max-w-[250px]">{patient.address}</span>
          </div>
        );
      },
    },
    ...scopeColumns,
    {
      id: 'actions',
      size: 50,
      cell: ({ row }) => (
        <RenderPatientActions
          name={`${row.original.firstName} ${row.original.lastName}`}
          patientId={row.original.id}
          original={row.original}
        />
      ),
    },
  ];
};
