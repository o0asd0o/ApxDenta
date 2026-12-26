import React from 'react';

import { recordGroups, type SubmittedCheckup } from './record';

type Props = { current: SubmittedCheckup; canViewPrices: boolean };

const RecordSummary: React.FC<Props> = ({ current, canViewPrices }) => {
  const record = current.record;

  if (!record) return null;
  const advice = record.advice;

  return (
    <section className="space-y-2 rounded-xl border bg-slate-50 p-3">
      <h3 className="font-semibold">Medical Record</h3>
      {!record.outcomes.length && <p>No approved treatments.</p>}
      {recordGroups(current).map((g) => {
        const usage = record.summary.find(
          (s) => s.treatmentId === g.treatmentId,
        );

        return (
          <div className="space-y-1 border-t pt-2" key={g.treatmentId}>
            <strong>{g.name}</strong>
            {g.rows.map((r) => (
              <p key={r.area + r.serviceId}>
                {r.area === 'TOOTH' ? 'Tooth ' + r.badge : r.label} ·{' '}
                {r.done ? 'Done' : 'Not Done'} {r.reason && '· ' + r.reason}
              </p>
            ))}
            {canViewPrices && usage?.price && (
              <p>Treatment price · {usage.price}</p>
            )}
            {usage?.components.map((c) => (
              <p key={c.id}>
                Component · {c.name} × {c.quantity}
              </p>
            ))}
            {usage?.medicines.map((m) => (
              <p key={m.id}>
                Medicine · {m.name} × {m.quantity}
              </p>
            ))}
          </div>
        );
      })}
      {advice?.action === 'RECOMMEND' && (
        <p>Recommended next · {advice.name}</p>
      )}
      {advice?.action === 'SUGGEST' &&
        current.medicalServices.map(
          (s) =>
            advice.serviceIds.includes(s.id) && (
              <p key={s.id}>
                Suggested · Tooth {s.toothNumber} · {s.name}
              </p>
            ),
        )}
    </section>
  );
};

export default RecordSummary;
