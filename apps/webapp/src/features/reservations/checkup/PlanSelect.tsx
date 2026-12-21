import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components';
import React from 'react';

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { id: string; name: string; code?: string; visitType?: string }[];
};

const PlanSelect: React.FC<Props> = ({ label, value, onChange, options }) => {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label}>
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent className="z-[60] max-w-[min(22rem,90vw)]">
        {options.map((o) => (
          <SelectItem value={o.id} key={o.id}>
            {o.code && (
              <span className="mr-2 text-xs text-primary">{o.code}</span>
            )}
            {o.visitType && (
              <span className="mr-2 rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600">
                {o.visitType === 'MULTIPLE_VISIT' ? 'Multi' : 'Single'}
              </span>
            )}
            {o.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export { PlanSelect };

export default PlanSelect;
