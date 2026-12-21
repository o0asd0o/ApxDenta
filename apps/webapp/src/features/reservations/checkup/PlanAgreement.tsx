import { cn } from '@/lib/utils';
import { Textarea } from '@repo/ui/components';
import { Check, Clock3 } from 'lucide-react';
import { ToothChart } from './ToothChart';
import { archLabel, toothNames } from './__helpers';
import type { Decision, StepProps } from './__types';

const reasons = [
  "Doesn't meet condition",
  'Patient disagrees',
  'Not enough time',
];

function DecisionControls({
  service,
  decide,
}: {
  service: Decision;
  decide: (changes: Partial<Decision>, timing?: 'blur') => void;
}) {
  const reason = service.unapprovedReason;
  const other = reasons.includes(reason) ? '' : reason;
  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        {[true, false].map((approved) => (
          <button
            key={String(approved)}
            type="button"
            aria-pressed={service.approved === approved}
            onClick={() =>
              decide({ approved, unapprovedReason: approved ? '' : reason })
            }
            className={cn(
              'flex items-center justify-center gap-2 cursor-pointer rounded-md border px-3 py-2 font-semibold',
              service.approved !== approved
                ? 'text-gray-700 hover:bg-gray-50'
                : approved
                  ? 'border-primary bg-primary/10 text-primary-700'
                  : 'border-red-400 bg-red-50 text-red-700',
            )}
          >
            {approved ? <Check size={15} /> : <Clock3 size={15} />}
            {approved ? 'Approve' : 'Not now'}
          </button>
        ))}
      </div>
      {service.approved === false && (
        <fieldset className="min-w-0 space-y-2">
          <legend className="mb-2 font-semibold">Reason (optional)</legend>
          <div className="flex flex-wrap gap-1.5">
            {reasons.map((option) => (
              <button
                type="button"
                key={option}
                aria-pressed={reason === option}
                onClick={() =>
                  decide({ unapprovedReason: reason === option ? '' : option })
                }
                className="rounded-md border px-2 py-1.5 cursor-pointer text-xs text-slate-600 aria-pressed:border-primary aria-pressed:text-primary-700 aria-pressed:bg-primary/5"
              >
                {option}
              </button>
            ))}
          </div>
          <div className="block text-xs text-slate-600">
            <span className="flex justify-between">
              Other<span>{other.length}/200</span>
            </span>
            <Textarea
              className="mt-1"
              rows={2}
              aria-label="Other reason"
              maxLength={200}
              placeholder="Type a reason"
              value={other}
              onChange={(e) =>
                decide({ unapprovedReason: e.target.value }, 'blur')
              }
            />
          </div>
        </fieldset>
      )}
    </>
  );
}

export function PlanAgreement(props: StepProps) {
  const { data, draft, update } = props;
  return (
    <>
      {draft.medicalServices.length > 0 && <ToothChart {...props} readOnly />}
      <p className="text-gray-600">Choose a decision for each treatment.</p>
      {(['medicalServices', 'cosmeticServices'] as const).map((key) => {
        const services = draft[key];
        if (!services.length) return null;
        return (
          <section key={key} className="space-y-3">
            <h3 className="font-bold">
              {key === 'medicalServices'
                ? 'Medical service'
                : 'Cosmetic service'}
            </h3>
            {[...new Set(services.map((s) => s.treatmentId))].map((id) => {
              const treatment = data.treatments.find((t) => t.id === id);
              return (
                <div key={id} className="rounded-xl border divide-y">
                  <div className="p-3 space-y-2">
                    <strong>{treatment?.name}</strong>
                    {treatment?.visitType === 'MULTIPLE_VISIT' && (
                      <details className="text-xs">
                        <summary className="cursor-pointer font-semibold text-primary">
                          View schedule
                        </summary>
                        <ol className="space-y-2 pt-2 list-decimal pl-4">
                          {treatment.visits.map((v) => (
                            <li key={v.sequence}>
                              {v.name}
                              {v.gracePeriod && v.gracePeriodUnit
                                ? ` · Grace period ${v.gracePeriod} ${v.gracePeriodUnit.toLowerCase()}`
                                : ''}
                            </li>
                          ))}
                        </ol>
                        {!treatment.visits.length && 'No visits configured.'}
                      </details>
                    )}
                  </div>
                  {services
                    .filter((s) => s.treatmentId === id)
                    .map((service) => {
                      const tooth = 'toothNumber' in service;
                      const condition =
                        tooth &&
                        data.conditions.find(
                          (c) => c.id === service.toothConditionId,
                        );
                      return (
                        <div
                          key={tooth ? service.toothNumber : service.rowId}
                          data-undecided={
                            service.approved === undefined || undefined
                          }
                          className="p-3 space-y-3 break-words"
                        >
                          {tooth ? (
                            <div
                              className={cn(
                                'border-l-4 pl-2 space-y-1',
                                service.recommended
                                  ? 'border-yellow-400'
                                  : 'border-red-400',
                              )}
                            >
                              <strong>
                                {toothNames[(service.toothNumber % 10) - 1]} ·
                                Tooth {service.toothNumber}
                              </strong>
                              {condition && (
                                <p>
                                  <span className="text-xs text-primary-700 mr-2">
                                    {condition.code}
                                  </span>
                                  {condition.name}
                                </p>
                              )}
                              {service.note && (
                                <p className="text-slate-600">{service.note}</p>
                              )}
                            </div>
                          ) : (
                            <div>
                              <strong>{archLabel(service)}</strong>
                              <p>{service.condition}</p>
                            </div>
                          )}
                          <DecisionControls
                            service={service}
                            decide={(changes, timing) =>
                              update(
                                {
                                  [key]: services.map((s) =>
                                    s === service ? { ...s, ...changes } : s,
                                  ),
                                },
                                timing,
                              )
                            }
                          />
                        </div>
                      );
                    })}
                </div>
              );
            })}
          </section>
        );
      })}
    </>
  );
}
