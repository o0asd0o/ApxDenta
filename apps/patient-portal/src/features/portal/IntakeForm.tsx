import { failure, when } from '@repo/browser/portal';
import { intakeSubmission } from '@repo/schemas';
import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import React, { useState } from 'react';
import { toast } from 'sonner';

import { type PageProps, upcoming, type Visit } from './__helpers';
import { usePortal } from './use-portal';

type Props = PageProps & { visit?: Visit };

const IntakeForm: React.FC<Props> = ({ visit, data }) => {
  const { portal, refresh } = usePortal();
  const navigate = useNavigate();
  const entry = data.intakes.find((i) => i.reservationId === visit?.id);

  const [details, set] = useState(
    entry?.details ?? {
      age: String(data.identity.age),
      allergies: '',
      medication: '',
      conditions: '',
      brushing: '',
      flossing: '',
      concerns: '',
    },
  );

  const save = useMutation(
    portal.intake.mutationOptions({
      onError: failure,
      onSuccess: async (_, input) => {
        await refresh();
        toast.success(input.submit ? 'Sent to your care team' : 'Draft saved');

        if (input.submit)
          await navigate({ to: '/portal/$page', params: { page: 'visits' } });
      },
    }),
  );

  if (!visit || (!upcoming(visit) && !entry?.submittedAt))
    return <p>This form is unavailable.</p>;
  const locked = !!entry?.submittedAt;

  return (
    <>
      <Link className="pp-link" to="/portal/$page" params={{ page: 'visits' }}>
        ← My visits
      </Link>
      <h1>Pre-visit form</h1>
      <p>
        {visit.treatment} · {when(visit.startTime)}
      </p>
      {locked ? (
        <p>
          {entry.reviewedAt
            ? 'Reviewed by your clinic.'
            : 'Submitted for review.'}{' '}
          Contact your clinic to report changes.
        </p>
      ) : (
        <p>
          Your dentist will review your answers. Enter “None” where applicable.
        </p>
      )}
      <form
        className="pp-card space-y-6"
        onSubmit={(e) => {
          e.preventDefault();

          if (!intakeSubmission.safeParse(details).success) {
            toast.error('Complete all required answers.');

            return;
          }

          save.mutate({ reservationId: visit.id, details, submit: true });
        }}
      >
        <fieldset
          disabled={locked || save.isPending}
          className="grid gap-5 sm:grid-cols-2"
        >
          <label className="sm:col-span-2">
            Age
            <input
              type="number"
              min="0"
              max="125"
              required
              value={details.age}
              onChange={(e) => set({ ...details, age: e.target.value })}
            />
          </label>
          <label>
            Brushing frequency
            <select
              required
              value={details.brushing}
              onChange={(e) => set({ ...details, brushing: e.target.value })}
            >
              <option value="">Select frequency</option>
              {intakeSubmission.shape.brushing.options.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Flossing frequency
            <select
              required
              value={details.flossing}
              onChange={(e) => set({ ...details, flossing: e.target.value })}
            >
              <option value="">Select frequency</option>
              {intakeSubmission.shape.flossing.options.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Allergies
            <textarea
              required
              maxLength={500}
              value={details.allergies}
              onChange={(e) => set({ ...details, allergies: e.target.value })}
            />
          </label>
          <label>
            Medical conditions and history
            <textarea
              required
              maxLength={500}
              value={details.conditions}
              onChange={(e) => set({ ...details, conditions: e.target.value })}
            />
          </label>
          <label>
            Current medications
            <textarea
              required
              maxLength={500}
              value={details.medication}
              onChange={(e) => set({ ...details, medication: e.target.value })}
            />
          </label>
          <label>
            Concerns for this visit (optional)
            <textarea
              maxLength={500}
              value={details.concerns}
              onChange={(e) => set({ ...details, concerns: e.target.value })}
            />
          </label>
        </fieldset>
        {!locked && (
          <div className="flex flex-wrap gap-3">
            <button className="pp-btn" disabled={save.isPending} type="submit">
              Submit for review
            </button>
            <button
              className="pp-btn secondary"
              disabled={save.isPending}
              type="button"
              onClick={() =>
                save.mutate({ reservationId: visit.id, details, submit: false })
              }
            >
              Save draft
            </button>
          </div>
        )}
      </form>
    </>
  );
};

export default IntakeForm;
