import React from 'react';

import { describeService, initialDraft } from './__helpers';
import type { CheckupData } from './__types';
import RecordSummary from './RecordSummary';

type Props = { data: CheckupData };

const CheckupSummary: React.FC<Props> = ({ data }) => {
  const saved = data.current;

  if (!saved) return null;
  const draft = initialDraft(data);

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
      <details>
        <summary className="cursor-pointer text-primary font-medium">
          Oral check
        </summary>
        <p className="mt-2">Occlusion · {saved.occlusi.toLowerCase()}</p>
        <p>Torus palatinus · {saved.torusPalatinus.toLowerCase()}</p>
        <p>Torus mandibularis · {saved.torusMandibularis.toLowerCase()}</p>
        <p>Palatum · {saved.palatum.toLowerCase()}</p>
        <p>Diastema · {saved.diastema || '—'}</p>
        <p>Anomalies · {saved.anomalous || '—'}</p>
        {saved.othersNotListed && (
          <p>Other findings · {saved.othersNotListed}</p>
        )}
      </details>
      {saved.record && <RecordSummary current={saved} />}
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
