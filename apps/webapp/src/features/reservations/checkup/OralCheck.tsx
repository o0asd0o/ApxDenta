import { oralCheckSchema } from '@repo/schemas';
import {
  RadioCardGroup,
  RadioCardIndicator,
  RadioCardItem,
  Textarea,
} from '@repo/ui/components';
import type { StepProps } from './__types';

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
const labels: Record<string, string> = {
  NORMAL: 'Normal bite',
  CROSS: 'Cross bite',
  STEEP: 'Steep bite',
  LEFT: 'Left side',
  RIGHT: 'Right side',
  BOTH: 'Both sides',
};

function Choices({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 font-semibold">{label}</legend>
      <RadioCardGroup
        aria-label={label}
        value={value}
        onValueChange={onChange}
        className={options.length % 2 ? 'grid-cols-3' : 'grid-cols-2'}
      >
        {options.map((option) => (
          <RadioCardItem
            key={option}
            value={option}
            className="flex items-center gap-1.5 text-xs cursor-pointer data-[state=checked]:bg-primary/5 data-[state=checked]:text-primary-700"
          >
            <RadioCardIndicator />
            {labels[option] ?? option[0] + option.slice(1).toLowerCase()}
          </RadioCardItem>
        ))}
      </RadioCardGroup>
    </fieldset>
  );
}

export function OralCheck({ draft, update }: StepProps) {
  return (
    <>
      {findings.map(([key, label]) => (
        <Choices
          key={key}
          label={label}
          options={oralCheckSchema.shape[key].options}
          value={draft[key]}
          onChange={(option) => update({ [key]: option })}
        />
      ))}
      {details.map(([key, flag, label, placeholder]) => (
        <div key={key} className="space-y-2">
          <Choices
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
}
