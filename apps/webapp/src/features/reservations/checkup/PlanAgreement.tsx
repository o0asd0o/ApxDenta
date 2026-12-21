import React from 'react';

import { cn } from '@/lib/utils';

import { archLabel, toothNames } from './__helpers';
import type { CheckupData, Draft } from './__types';
import { DecisionControls } from './DecisionControls';
import { ToothChart } from './ToothChart';

type Props = {
  data: CheckupData;
  draft: Draft;
  update: (changes: Partial<Draft>, timing?: 'blur') => void;
};

const PlanAgreement: React.FC<Props> = ({ data, draft, update }) => {
  return (
    <>
      {draft.medicalServices.length > 0 && (
        <ToothChart data={data} draft={draft} update={update} readOnly />
      )}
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
};

export { PlanAgreement };

export default PlanAgreement;
