import React from 'react';

import DisclosureSection from '@/components/DisclosureSection';

import { describeService, initialDraft } from './__helpers';
import type { CheckupData } from './__types';
import RecordSummary from './RecordSummary';

type Props = { data: CheckupData; canViewPrices: boolean };

const CheckupSummary: React.FC<Props> = ({ data, canViewPrices }) => {
  const saved = data.current;

  if (!saved) return null;

  const draft = initialDraft(data);

  const occlusion =
    saved.occlusi.charAt(0).toUpperCase() +
    saved.occlusi.slice(1).toLowerCase();

  const oralFindings = [
    ['Occlusion', occlusion],
    ['Torus palatinus', saved.torusPalatinus.toLowerCase()],
    ['Torus mandibularis', saved.torusMandibularis.toLowerCase()],
    ['Palatum', saved.palatum.toLowerCase()],
    ['Diastema', saved.diastema],
    ['Anomalous teeth', saved.anomalous],
    ...(saved.othersNotListed
      ? [['Other findings', saved.othersNotListed]]
      : []),
  ];

  return (
    <section className="space-y-3 text-sm break-words">
      <h3 className="font-semibold">
        Medical Checkup {data.editable ? '' : '· Read only'}
      </h3>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
        <dt>Blood pressure</dt>
        <dd>
          {saved.bloodPressureMm}/{saved.bloodPressureHg} mmHg
        </dd>
        <dt>Illnesses</dt>
        <dd>{saved.particularSickness.join(', ') || 'None recorded'}</dd>
        <dt>Allergies</dt>
        <dd>{saved.allergies.join(', ') || 'None recorded'}</dd>
      </dl>
      <DisclosureSection
        title="Oral check"
        preview={occlusion ? `Occlusion: ${occlusion}` : undefined}
      >
        <dl className="mt-1 divide-y rounded-xl border bg-muted/40 px-3 text-sm">
          {oralFindings.map(([label, value]) => (
            <div
              key={label}
              className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-3 py-2.5 wrap-anywhere"
            >
              <dt className="font-medium text-slate-600">{label}</dt>
              <dd className="whitespace-pre-wrap first-letter:uppercase">
                {value?.trim() ? value : 'Not recorded'}
              </dd>
            </div>
          ))}
        </dl>
      </DisclosureSection>
      {saved.record && (
        <RecordSummary current={saved} canViewPrices={canViewPrices} />
      )}
      <h3 className="font-semibold">Treatment plan</h3>
      {[...draft.medicalServices, ...draft.cosmeticServices].map((service) => {
        const { name, detail } = describeService(service, data);

        return (
          <div key={name + detail} className="border-t py-2">
            <strong>{name}</strong>
            <p className="text-gray-600">{detail}</p>
            <p className={service.approved ? 'text-green-700' : 'text-red-600'}>
              {service.approved
                ? 'Approved'
                : ['Not now', service.unapprovedReason]
                    .filter(Boolean)
                    .join(' · ')}
            </p>
          </div>
        );
      })}
    </section>
  );
};

export { CheckupSummary };

export default CheckupSummary;
