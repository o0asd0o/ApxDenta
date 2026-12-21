import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { CalendarPlus, Pencil } from 'lucide-react';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import type React from 'react';

import { PATIENT_STATUS_COLORS } from '@/features/staff/view/sub-pages/__helpers';
import { useTRPC } from '@/lib/trpc';
import { getInitials } from '@/lib/utils';
import { Route } from '@/routes/_protected/(clinic)/patients/$patientId';

import { useUpdatePatientAction } from '../__common/context/context';
import Appointments from './sub-pages/Appointments';
import MedicalRecord from './sub-pages/MedicalRecord';
import PatientInformation from './sub-pages/PatientInformation';

const tabs = ['information', 'history', 'next', 'medical'] as const;

const labels = {
  information: 'Patient Information',
  history: 'Appointment History',
  next: 'Next Treatment',
  medical: 'Medical Record',
};

const ViewPatient: React.FC = () => {
  const params = Route.useParams();
  const trpc = useTRPC();
  const edit = useUpdatePatientAction();

  const [tab, setTab] = useQueryState(
    'tab',
    parseAsStringLiteral(tabs).withDefault('information'),
  );

  const { data } = useQuery(trpc.patients.getPatient.queryOptions(params));
  const patient = data?.data;

  const record = useQuery({
    ...trpc.patients.getPatientRecord.queryOptions(params),
    enabled: Boolean(patient),
    refetchOnMount: true,
  });

  if (!patient)
    return (
      <div className="p-5">
        Patient unavailable.{' '}
        <Link className="text-primary" to="/patients">
          Return to patients
        </Link>
      </div>
    );
  const name = `${patient.firstName} ${patient.lastName}`;

  return (
    <div key={patient.id} className="min-w-0">
      <Breadcrumb className="px-5 py-3 border-b">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild className="text-primary hover:underline">
              <Link to="/patients">Patients</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-foreground">
              Patient Details
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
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
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button className="gap-2" asChild>
            <Link to="/reservations" search={{ patientId: patient.id }}>
              <CalendarPlus className="size-4" />
              Create Appointment
            </Link>
          </Button>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => edit({ ...params, name })}
          >
            <Pencil className="size-4" />
            <span>
              Edit<span className="hidden sm:inline"> Patient</span>
            </span>
          </Button>
        </div>
      </div>
      <Tabs
        value={tab}
        onValueChange={(value) => setTab(tabs.find((t) => t === value) ?? null)}
      >
        <TabsList
          aria-label="Patient details"
          className="grid grid-cols-2 lg:flex lg:justify-start lg:gap-10 w-full h-auto border-b rounded-none bg-transparent p-0 lg:px-5"
        >
          {tabs.map((value) => (
            <TabsTrigger
              key={value}
              value={value}
              className="min-h-11 flex-none rounded-none border-0 border-b-2 p-0 text-xs sm:text-sm text-muted-foreground hover:text-primary data-[state=active]:shadow-none data-[state=active]:text-primary data-[state=active]:border-primary"
            >
              {labels[value]}
            </TabsTrigger>
          ))}
        </TabsList>
        {record.isPending ? (
          <Skeleton className="h-60 m-5" />
        ) : record.isError || !record.data.data ? (
          <div className="flex items-center gap-3 p-5" role="alert">
            Could not load patient records.
            <Button variant="outline" onClick={() => record.refetch()}>
              Retry
            </Button>
          </div>
        ) : (
          <>
            <TabsContent className="px-5 py-2" value="information">
              <PatientInformation patient={patient} record={record.data.data} />
            </TabsContent>
            <TabsContent className="px-5 py-2" value="history">
              <Appointments
                reservations={record.data.data.reservations}
                upcoming={false}
              />
            </TabsContent>
            <TabsContent className="px-5 py-2" value="next">
              <Appointments
                reservations={record.data.data.reservations}
                upcoming
              />
            </TabsContent>
            <TabsContent value="medical" className="px-3 py-2 sm:px-5">
              <MedicalRecord checkups={record.data.data.checkups} />
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
};

export default ViewPatient;
