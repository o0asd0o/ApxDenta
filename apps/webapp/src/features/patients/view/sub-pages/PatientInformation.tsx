import { FileText } from 'lucide-react';
import type React from 'react';

import { formatDate } from '@/lib/utils';

import type { Patient, PatientRecord } from '../__types';

const sentenceCase = (value: string) =>
  value.slice(0, 1) + value.slice(1).toLowerCase();

const answers = {
  LESS_THAN_3_MONTHS: 'Less than 3 months ago',
  LESS_THAN_6_MONTHS: 'Less than 6 months ago',
  A_YEAR_AGO: 'About a year ago',
  DONT_REMEMBER: 'Does not remember',
  TEENAGER: 'As a teenager',
  ABOUT_20: 'Around age 20',
  ABOUT_30: 'Around age 30',
  AFTER_30: 'After age 30',
  NEVER: 'Never',
  ONCE: 'Once',
  TWICE: 'Twice',
  THRICE: 'Three times',
  MORE_THAN_THRICE: '3+ times',
  AROUND_1_MINUTE: 'Around 1 minute',
  ABOUNT_2_MINUTES: 'Around 2 minutes',
  MORE_THAN_2_MINUTES: 'More than 2 minutes',
  I_DONT_KNOW: 'Unknown',
  EVERY_3_MONTHS: 'Every 3 months',
  EVERY_6_MONTHS: 'Every 6 months',
  EVERY_YEAR: 'Every year',
  AS_OCCUR: 'As needed',
};

type Props = {
  patient: Patient;
  record: PatientRecord;
};

const PatientInformation: React.FC<Props> = ({ patient, record }) => {
  const checkup = record.checkups.find((item) => item.status === 'LATEST');
  const attachments = record.reservations.flatMap((r) => r.attachments);

  const sections = [
    {
      title: 'Basic Information',
      fields: {
        'Phone number': (
          <a
            className="text-primary hover:underline"
            href={`tel:${patient.phoneNumber}`}
          >
            {patient.phoneNumber}
          </a>
        ),
        Email: (
          <a
            className="text-primary hover:underline"
            href={`mailto:${patient.email}`}
          >
            {patient.email}
          </a>
        ),
        Address: patient.address,
        Registered: formatDate(patient.createdAt),
      },
    },
    {
      title: 'Medical History',
      date: checkup?.updatedAt,
      fields: checkup
        ? {
            'Blood pressure': `${checkup.bloodPressureMm}/${checkup.bloodPressureHg} mmHg`,
            'Medical conditions': checkup.particularSickness.join(', '),
            Allergies: checkup.allergies.join(', '),
            Occlusion: sentenceCase(checkup.occlusi),
            'Torus palatinus': sentenceCase(checkup.torusPalatinus),
            'Torus mandibularis': sentenceCase(checkup.torusMandibularis),
            Palatum: sentenceCase(checkup.palatum),
            Diastema: checkup.diastema,
            Anomalies: checkup.anomalous,
            'Other findings': checkup.othersNotListed,
          }
        : null,
    },
    {
      title: 'Oral Hygiene Habits',
      fields: {
        'Last dental visit': answers[patient.lastDentalVisit],
        'Dental care started': answers[patient.dentalCareStart],
        'Daily brushing': answers[patient.washTeethFrequency],
        'Brushing duration': answers[patient.oralHygieneDuration],
        'Toothbrush replacement': answers[patient.changeToothBrushFrequency],
        'Uses mouthwash': patient.usingMouthWash ? 'Yes' : 'No',
        'Uses dental floss': patient.usingDentalFloss ? 'Yes' : 'No',
      },
    },
  ];

  return (
    <div className="divide-y text-sm [&_h3]:border-l-2 [&_h3]:border-black [&_h3]:pl-2 [&_h3]:font-semibold [&_h3]:uppercase">
      {sections.map(({ title, date, fields }) => (
        <section key={title} className="py-5 space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <h3>{title}</h3>
            {date && (
              <span className="text-xs text-muted-foreground">
                Updated {formatDate(date)}
              </span>
            )}
          </div>
          {fields ? (
            <dl className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
              {Object.entries(fields).map(([label, value]) => (
                <div key={label} className="space-y-1">
                  <dt className="text-muted-foreground text-xs">{label}</dt>
                  <dd className="font-medium break-words">
                    {value ? (
                      label === 'Allergies' ||
                      label === 'Medical conditions' ? (
                        <strong className="text-amber-800">{value}</strong>
                      ) : (
                        value
                      )
                    ) : (
                      <span className="font-normal text-muted-foreground">
                        Not recorded
                      </span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-muted-foreground">
              No current checkup recorded.
            </p>
          )}
        </section>
      ))}
      <section className="py-5 space-y-4">
        <h3>Attachments</h3>
        {attachments.length ? (
          <div className="flex flex-wrap gap-3">
            {attachments.map((file) => {
              const url = `${import.meta.env.VITE_PUBLIC_CDN_URL}${file.url}`;

              return (
                <a
                  className="w-40 overflow-hidden rounded-md border hover:border-primary"
                  key={file.id}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {file.type.startsWith('image/') && (
                    <img
                      alt=""
                      loading="lazy"
                      src={url}
                      className="w-full h-28 object-cover"
                    />
                  )}
                  <span className="flex items-center gap-2 p-2 text-xs">
                    <FileText className="size-4 shrink-0 text-primary" />
                    <span className="truncate">{file.name}</span>
                  </span>
                </a>
              );
            })}
          </div>
        ) : (
          <p className="text-muted-foreground">No attachments yet.</p>
        )}
      </section>
    </div>
  );
};

export default PatientInformation;
