import { oralCheckSchema } from '@repo/schemas';
import { Textarea } from '@repo/ui/components';
import React from 'react';

import type { CheckupData, Draft } from './__types';
import { OralCheckChoices } from './OralCheckChoices';

const findings = [
  ['occlusi', 'Occlusion'],
  ['torusPalatinus', 'Torus palatinus'],
  ['torusMandibularis', 'Torus mandibularis'],
  ['palatum', 'Palatum'],
] as const;

const details = [
  ['diastema', 'hasDiastema', 'Diastema', 'Explain where and how wide'],
  ['anomalous', 'hasAnomaly', 'Anomalous teeth', 'Describe the affected teeth'],
] as const;

type Props = {
  data: CheckupData;
  draft: Draft;
  update: (changes: Partial<Draft>, timing?: 'blur') => void;
};

const OralCheck: React.FC<Props> = ({ draft, update }) => {
  return (
    <>
      {findings.map(([key, label]) => (
        <OralCheckChoices
          key={key}
          label={label}
          options={oralCheckSchema.shape[key].options}
          value={draft[key]}
          onChange={(option) => update({ [key]: option })}
        />
      ))}
      {details.map(([key, flag, label, placeholder]) => (
        <div key={key} className="space-y-2">
          <OralCheckChoices
            label={label}
            options={['NO', 'YES']}
            value={draft[flag] === undefined ? '' : draft[flag] ? 'YES' : 'NO'}
            onChange={(option) =>
              update({
                [flag]: option === 'YES',
                [key]: option === 'YES' ? draft[key] : '',
              })
            }
          />
          {draft[flag] && (
            <Textarea
              aria-label={`${label} details`}
              rows={2}
              maxLength={200}
              placeholder={placeholder}
              value={draft[key]}
              onChange={(e) => update({ [key]: e.target.value }, 'blur')}
            />
          )}
        </div>
      ))}
      <label
        htmlFor="other-findings"
        className="flex justify-between font-semibold"
      >
        Other
        <span className="font-normal text-xs text-slate-500">
          {draft.othersNotListed.length}/200
        </span>
      </label>
      <Textarea
        id="other-findings"
        rows={2}
        maxLength={200}
        placeholder="Other findings (optional)"
        value={draft.othersNotListed}
        onChange={(e) => update({ othersNotListed: e.target.value }, 'blur')}
      />
    </>
  );
};

export { OralCheck };

export default OralCheck;
