import { Button } from '@repo/ui/components';
import {
  CircleCheck,
  CircleMinus,
  FileCheck2,
  FileX2,
  PenLine,
  Printer,
  Stethoscope,
} from 'lucide-react';
import React, { useRef } from 'react';

import { renderDocument } from '@/components/print/document';
import PrintLayout from '@/components/print/PrintLayout';

import { describeService } from './__helpers';
import type { ArchPlan, CheckupData, Draft, ToothPlan } from './__types';

function printSummary(
  frame: HTMLIFrameElement,
  data: CheckupData,
  approved: boolean,
  reservationId: string,
  services: (ToothPlan | ArchPlan)[],
) {
  const doc = frame.contentDocument;

  if (!doc) return;
  const { reservation, dentist } = data;
  const patient = reservation.firstName + ' ' + reservation.lastName;
  const doctor = 'Dr. ' + dentist.firstName + ' ' + dentist.lastName;
  const title = approved ? 'Informed Consent' : 'Informed Refusal';
  renderDocument(
    doc,
    title,
    <PrintLayout
      title={title}
      patient={patient}
      badge={
        <span className="badge">
          <PenLine />
          For signature
        </span>
      }
      details={
        <>
          <h2>
            <Stethoscope />
            Dentist
          </h2>
          <strong>{doctor}</strong>
          <p>
            Visit{' '}
            {reservation.startTime.toLocaleDateString('en-US', {
              dateStyle: 'medium',
            })}
          </p>
        </>
      }
    >
      <h2>
        Treatment decisions · Reservation #
        {reservationId.slice(0, 8).toUpperCase()}
      </h2>
      {services.map((service, index) => {
        const { name, detail } = describeService(service, data);

        return (
          <section key={index} className="decision">
            <strong className="label">
              {service.approved ? <CircleCheck /> : <CircleMinus />}
              {name ?? 'Treatment'}
            </strong>
            <p>{detail}</p>
            <p>
              <b>Decision · {approved ? 'Approved' : 'Not now'}</b>
            </p>
            {!approved && service.unapprovedReason && (
              <p>Reason · {service.unapprovedReason}</p>
            )}
          </section>
        );
      })}
      <footer>
        <h2>
          <PenLine />
          Acknowledgment
        </h2>
        <p>
          {approved
            ? 'I approve the treatments listed above.'
            : 'I decline the treatments listed above at this time.'}{' '}
          My signature confirms the decisions recorded in this summary.
        </p>
        <div className="signatures">
          <span>
            Patient signature<small>{patient}</small>
          </span>
          <span>Date</span>
          <span>
            Dentist signature<small>{doctor}</small>
          </span>
          <span>Date</span>
        </div>
      </footer>
    </PrintLayout>,
  );
  frame.contentWindow?.print();
}

type Props = {
  reservationId: string;
  data: CheckupData;
  draft: Draft;
  saved?: boolean;
};

const AgreementDocuments: React.FC<Props> = ({
  data,
  draft,
  reservationId,
  saved = false,
}) => {
  const frame = useRef<HTMLIFrameElement>(null);
  const all = [...draft.medicalServices, ...draft.cosmeticServices];

  return (
    <>
      <h2 className="font-bold text-center text-lg">Agreement documents</h2>
      {[true, false].map((approved) => {
        const services = all.filter((s) => s.approved === approved);
        const title = approved ? 'Informed Consent' : 'Informed Refusal';

        return (
          <div
            key={title}
            className="rounded-xl border p-4 flex flex-wrap gap-3 items-center"
          >
            {approved ? (
              <FileCheck2 className="text-primary size-6" />
            ) : (
              <FileX2 className="text-red-500 size-6" />
            )}
            <div className="flex-1 min-w-36">
              <strong>{title}</strong>
              <p className="text-xs text-slate-600">
                {services.length}{' '}
                {services.length === 1 ? 'treatment' : 'treatments'} ·{' '}
                {approved ? 'Approved' : 'Not now'}
              </p>
            </div>
            <Button
              variant="secondary"
              className="text-primary-700 gap-2 text-xs max-sm:w-full"
              disabled={!services.length}
              aria-label={`Print ${title}`}
              onClick={() => {
                if (frame.current)
                  printSummary(
                    frame.current,
                    data,
                    approved,
                    reservationId,
                    services,
                  );
              }}
            >
              <Printer size={16} /> Print Document
            </Button>
          </div>
        );
      })}
      <p className="text-xs text-slate-600">
        Print unsigned summaries for review.
        {!saved && ' Select Done to save this checkup.'}
      </p>
      <iframe
        title="Print preview"
        ref={frame}
        tabIndex={-1}
        aria-hidden="true"
        className="absolute size-0 border-0"
      />
    </>
  );
};

export { AgreementDocuments };

export default AgreementDocuments;
