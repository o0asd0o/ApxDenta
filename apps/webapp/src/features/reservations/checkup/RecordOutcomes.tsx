import React from 'react';

import type { RecordGroup, RecordRow } from './record';
import RecordDecisions from './RecordDecisions';

type Props = {
  groups: RecordGroup[];
  changeOutcome: (row: RecordRow, timing?: 'blur') => void;
};

const RecordOutcomes: React.FC<Props> = ({ groups, changeOutcome }) => {
  return (
    <>
      {(['Treatment service', 'Cosmetic service'] as const).map((label, i) => {
        const section = groups.filter((g) => g.cosmetic === (i === 1));

        if (!section.length) return null;

        return (
          <section key={label} className="space-y-2">
            <h2 className="text-xs font-medium uppercase text-slate-500">
              {label}
            </h2>
            {section.map((group) => (
              <RecordDecisions
                key={group.treatmentId}
                group={group}
                update={changeOutcome}
              />
            ))}
          </section>
        );
      })}
      {!groups.length && (
        <p>
          No treatments approved. Review and save the visit without completed
          work.
        </p>
      )}
    </>
  );
};

export default RecordOutcomes;
