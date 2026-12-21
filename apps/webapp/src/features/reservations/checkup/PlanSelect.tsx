import React from 'react';

import { SelectField } from '@/components/SelectField';

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { id: string; name: string; code?: string; visitType?: string }[];
};

const PlanSelect: React.FC<Props> = ({ label, value, onChange, options }) => {
  return (
    <SelectField
      value={value}
      onValueChange={onChange}
      placeholder={label}
      aria-label={label}
      contentClassName="z-[60] max-w-[min(22rem,90vw)]"
      options={options.map((o) => ({
        value: o.id,
        textValue: o.name,
        label: (
          <>
            {o.code && (
              <span className="mr-2 rounded bg-primary/5 px-1.5 py-0.5 text-xs text-primary">
                {o.code}
              </span>
            )}
            {o.visitType && (
              <span className="mr-2 rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600">
                {o.visitType === 'MULTIPLE_VISIT' ? 'Multi' : 'Single'}
              </span>
            )}
            {o.name}
          </>
        ),
      }))}
    />
  );
};

export { PlanSelect };

export default PlanSelect;
