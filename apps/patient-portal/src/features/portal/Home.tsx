import { day, doctor } from '@repo/browser/portal';
import { formatBillMoney } from '@repo/domain/billing';
import { Link } from '@tanstack/react-router';
import { ArrowUpRight, CalendarPlus, ReceiptText } from 'lucide-react';
import type React from 'react';

import { balance, type PageProps, upcoming } from './__helpers';
import VisitCard from './VisitCard';

type Props = PageProps;

const Home: React.FC<Props> = ({ data }) => {
  const next = data.appointments.find(upcoming);
  const done = data.appointments.filter((r) => r.status === 'DONE').reverse();
  const pending = data.requests.filter((r) => r.status === 'OPEN').length;

  return (
    <>
      <div className="flex flex-wrap gap-4 justify-between items-center">
        <h1>Hello, {data.identity.firstName}</h1>
        {next && (
          <Link className="pp-btn" to="/portal/$page" params={{ page: 'book' }}>
            <CalendarPlus size={18} />
            Book an appointment
          </Link>
        )}
      </div>
      {pending > 0 && (
        <Link
          to="/portal/$page"
          params={{ page: 'visits' }}
          className="pp-link"
        >
          {pending} request{pending === 1 ? '' : 's'} awaiting clinic review →
        </Link>
      )}
      <div className="grid lg:grid-cols-[1.7fr_1fr] gap-5">
        {next ? (
          <VisitCard data={data} visit={next} hero />
        ) : (
          <section className="pp-card pp-hero flex flex-col justify-center items-start gap-4">
            <CalendarPlus size={30} />
            <h2>No upcoming visits</h2>
            <p>
              Choose a treatment and request a convenient time with your
              dentist.
            </p>
            <Link
              to="/portal/$page"
              params={{ page: 'book' }}
              className="pp-btn"
            >
              Book an appointment
            </Link>
          </section>
        )}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
          <Link
            to="/portal/$page"
            params={{ page: 'bills' }}
            className="pp-card flex flex-col justify-between gap-3"
          >
            <span className="flex items-center gap-2 md:text-sm lg:text-base">
              <ReceiptText className="md:hidden lg:block" size={17} />
              Outstanding balance
              <ArrowUpRight size={18} className="ml-auto" />
            </span>
            <strong className="text-2xl">
              {formatBillMoney(balance(data))}
            </strong>
          </Link>
          <Link
            to="/portal/$page"
            params={{ page: 'dental' }}
            className="pp-card flex flex-col justify-between gap-3"
          >
            <span className="flex justify-between">
              Last completed visit
              <ArrowUpRight size={18} />
            </span>
            <strong className="text-xl">
              {done[0] ? day(done[0].startTime) : 'No visits yet'}
            </strong>
          </Link>
        </div>
      </div>
      <section className="pp-card">
        <div className="flex justify-between gap-3 items-center">
          <h2>Recent visits</h2>
          <Link
            className="pp-link"
            to="/portal/$page"
            params={{ page: 'visits' }}
          >
            View all
          </Link>
        </div>
        {done.slice(0, 3).map((r) => (
          <Link
            className="pp-row"
            key={r.id}
            to="/portal/$page"
            params={{ page: 'dental' }}
            search={{ visit: r.id }}
          >
            <div>
              <strong>{r.treatment}</strong>
              <p>{doctor(r)}</p>
            </div>
            <span>{day(r.startTime)}</span>
          </Link>
        ))}
        {!done.length && <p>Your completed appointments will appear here.</p>}
      </section>
      {data.identity.clinicAddress && (
        <p>
          {data.identity.clinic} · {data.identity.clinicAddress}
        </p>
      )}
    </>
  );
};

export default Home;
