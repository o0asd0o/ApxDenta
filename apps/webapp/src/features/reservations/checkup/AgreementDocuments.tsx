import { Button } from '@repo/ui/components';
import { FileCheck2, FileX2, Printer } from 'lucide-react';
import React, { useRef } from 'react';

import { describeService } from './__helpers';
import type { ArchPlan, CheckupData, Draft, ToothPlan } from './__types';

function printSummary(
  frame: HTMLIFrameElement,
  data: CheckupData,
  title: string,
  services: (ToothPlan | ArchPlan)[],
) {
  const doc = frame.contentDocument;

  if (!doc) return;
  const { reservation, dentist } = data;
  doc.title = title;
  doc.body.replaceChildren();
  doc.body.style.cssText =
    'font: 12pt/1.5 sans-serif; margin: 2rem; overflow-wrap:anywhere; white-space:pre-wrap;';

  const line = (tag: string, text: string) => {
    const node = doc.createElement(tag);
    node.textContent = text;
    doc.body.append(node);
  };

  line('h1', title);
  line('p', 'Medical Checkup · Unsigned treatment decision summary');
  line(
    'p',
    `Patient · ${reservation.firstName} ${reservation.lastName}\nDentist · Dr. ${dentist.firstName} ${dentist.lastName}\nVisit · ${reservation.startTime.toLocaleDateString('en-US', { dateStyle: 'long' })}`,
  );

  for (const service of services) {
    const { name, detail } = describeService(service, data);
    line('h3', name ?? 'Treatment');
    line('p', detail);
    line(
      'p',
      service.approved
        ? 'Approved'
        : ['Not now', service.unapprovedReason].filter(Boolean).join(' · '),
    );
  }

  line(
    'p',
    '\nPatient signature ________________________  Date __________\n\nDentist signature ________________________  Date __________',
  );
  frame.contentWindow?.print();
}

type Props = {
  data: CheckupData;
  draft: Draft;
  saved?: boolean;
};

const AgreementDocuments: React.FC<Props> = ({
  data,
  draft,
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
                  printSummary(frame.current, data, title, services);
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
