import { day, doctor } from '@repo/browser/portal';
import { Odontogram, getTooth } from '@repo/ui/components';
import { Link, useSearch } from '@tanstack/react-router';
import React, { useState } from 'react';

import { type PageProps } from './__helpers';

type Props = PageProps;

const Dental: React.FC<Props> = ({ data }) => {
  const visit = useSearch({ strict: false }).visit?.toString();
  const [selected, setSelected] = useState<number | null>(null);

  const findings = data.records.flatMap((record) =>
    record.services.map((service) => ({ ...service, date: record.startTime })),
  );

  const recorded = new Set(findings.flatMap((s) => (s.tooth ? [s.tooth] : [])));
  const filtered = findings.filter((s) => s.tooth === selected);

  const done = data.appointments
    .filter((v) => v.status === 'DONE' && (!visit || v.id === visit))
    .reverse();

  return (
    <>
      <h1>My dental health</h1>
      <div className="pp-card grid items-center gap-6 lg:grid-cols-2">
        <Odontogram
          recorded={recorded}
          selected={selected}
          onSelect={setSelected}
        />
        <div className="space-y-3" aria-live="polite">
          <h2>
            {selected ? 'Tooth ' + selected : 'Explore your dental chart'}
          </h2>
          <p>
            {selected
              ? getTooth(selected)?.name
              : 'Select a tooth to see its history. Highlighted teeth have records from completed visits.'}
          </p>
          {selected && !filtered.length && (
            <p>No recorded treatments for this tooth.</p>
          )}
          {filtered.map((item) => (
            <div key={item.id} className="border-t pt-3">
              <strong>{item.name}</strong>
              <p>
                {item.condition} · {day(item.date)}
              </p>
              <p>{item.done ? 'Completed' : 'Not completed'}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="flex justify-between items-center gap-2">
        <h2>Treatment history</h2>
        {visit && (
          <Link
            className="pp-link"
            to="/portal/$page"
            params={{ page: 'dental' }}
          >
            All visits
          </Link>
        )}
      </div>
      {!done.length && <p>No completed visits to show.</p>}
      {done.map((v) => {
        const records = data.records.filter((r) => r.reservationId === v.id);

        return (
          <article key={v.id} className="pp-card space-y-3">
            <p>
              {day(v.startTime)} · {doctor(v)}
            </p>
            <h2>{v.treatment}</h2>
            {!records.length && <p>No treatment summary available.</p>}
            {records.map((record) => (
              <div key={record.id}>
                {record.services.map((s) => (
                  <div className="pp-row" key={s.id + s.area}>
                    <div>
                      <strong>{s.name}</strong>
                      <p>
                        {s.tooth
                          ? 'Tooth ' + s.tooth
                          : s.area === 'MAXILLA'
                            ? 'Upper arch'
                            : s.area === 'MANDIBLE'
                              ? 'Lower arch'
                              : 'Dental treatment'}{' '}
                        {s.condition}
                      </p>
                    </div>
                    <span>{s.done ? 'Completed' : 'Not completed'}</span>
                  </div>
                ))}
                {!!record.followUp.length && (
                  <div className="mt-3 rounded-xl bg-primary/5 p-4">
                    <strong>Recommended follow-up</strong>
                    <p>{record.followUp.join(', ')}</p>
                  </div>
                )}
              </div>
            ))}
          </article>
        );
      })}
    </>
  );
};

export default Dental;
