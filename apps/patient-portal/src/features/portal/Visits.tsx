import { doctor, requestLabels, when } from '@repo/browser/portal';
import { Link } from '@tanstack/react-router';
import type React from 'react';

import { decisions, type PageProps, upcoming, visitLabels } from './__helpers';
import VisitCard from './VisitCard';

type Props = PageProps;

const Visits: React.FC<Props> = ({ data }) => {
  const next = data.appointments.filter(upcoming);
  const past = data.appointments.filter((v) => !upcoming(v)).reverse();

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h1>My visits</h1>
        <Link className="pp-btn" to="/portal/$page" params={{ page: 'book' }}>
          Book a visit
        </Link>
      </div>
      {next.map((visit) => (
        <VisitCard key={visit.id} visit={visit} data={data} />
      ))}
      {!next.length && <p>No upcoming appointments.</p>}
      {!!data.requests.length && (
        <section className="pp-card">
          <h2>Appointment requests</h2>
          {data.requests.map((r) => (
            <div key={r.id} className="pp-row">
              <div>
                <strong>
                  {requestLabels[r.kind]} · {r.treatment}
                </strong>
                <p>
                  {doctor(r)} · {when(r.startTime)}
                </p>
              </div>
              <span>{decisions[r.status]}</span>
            </div>
          ))}
        </section>
      )}
      <section className="pp-card">
        <h2>Appointment history</h2>
        {past.map((r) => (
          <div className="pp-row" key={r.id}>
            <div>
              <strong>{r.treatment}</strong>
              <p>
                {doctor(r)} · {when(r.startTime)}
              </p>
            </div>
            {r.status === 'DONE' ? (
              <Link
                to="/portal/$page"
                params={{ page: 'dental' }}
                search={{ visit: r.id }}
                className="pp-link"
              >
                View visit →
              </Link>
            ) : (
              <span>{visitLabels[r.status]}</span>
            )}
          </div>
        ))}
        {!past.length && <p>No past visits yet.</p>}
      </section>
    </>
  );
};

export default Visits;
