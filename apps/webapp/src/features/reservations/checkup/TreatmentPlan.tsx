import { cn } from '@/lib/utils';
import { CosmeticServices } from './CosmeticServices';
import { ToothChart } from './ToothChart';
import type { StepProps } from './__types';

export function CheckupPages({
  labels,
  active,
  onChange,
}: {
  labels: [string, string];
  active: number;
  onChange: (index: number) => void;
}) {
  return (
    <div className="flex justify-center gap-2 items-center">
      {labels.map((title, i) => (
        <button
          type="button"
          aria-label={title}
          aria-pressed={active === i}
          key={title}
          onClick={() => onChange(i)}
          className={cn(
            'flex items-center gap-2 text-xs text-slate-500 cursor-pointer',
            active === i && 'font-bold text-primary',
          )}
        >
          {i === 1 && <span className="h-px w-5 bg-gray-300" />}
          <span className="grid size-6 place-items-center rounded-full border border-current">
            {i + 1}
          </span>
          <span>
            {title.split(' ')[0]}
            {title.endsWith(' service') && (
              <span className="sm:hidden"> service</span>
            )}
          </span>
        </button>
      ))}
    </div>
  );
}

export function TreatmentPlan(
  props: StepProps & {
    cosmetic: boolean;
  },
) {
  const { data, draft } = props;
  const medical = data.treatments.some((t) => t.category === 'MEDICAL_SERVICE');
  const { cosmetic } = props;
  return (
    <>
      <div className="space-y-1 text-center max-sm:sr-only">
        <h2 className="text-lg font-bold">
          {cosmetic ? 'Cosmetic service' : 'Medical service'}
        </h2>
        <p className="text-gray-500">
          {cosmetic
            ? 'Choose a treatment and the affected arches.'
            : 'Select a tooth to add or edit a finding.'}
        </p>
      </div>
      {cosmetic ? (
        <CosmeticServices {...props} />
      ) : (!medical && !draft.medicalServices.length) ||
        !data.conditions.length ? (
        <p className="text-center text-gray-500">
          {medical
            ? 'No tooth conditions configured.'
            : 'No medical treatments assigned to this doctor.'}
        </p>
      ) : (
        <ToothChart {...props} />
      )}
    </>
  );
}
