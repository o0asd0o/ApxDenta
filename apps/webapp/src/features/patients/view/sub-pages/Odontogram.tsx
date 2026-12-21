import type React from 'react';

import OdontogramChart from '@/components/odontogram/OdontogramChart';
import { teeth } from '@/components/odontogram/teeth';

type Props = {
  selected: number | null;
  recorded: Set<number>;
  onSelect: (number: number) => void;
};

const Odontogram: React.FC<Props> = ({ selected, recorded, onSelect }) => {
  return (
    <div className="flex flex-col items-center gap-3 px-2 py-5">
      <h3 className="font-semibold">Odontogram</h3>
      <OdontogramChart
        selected={selected}
        getMarker={(number) => (recorded.has(number) ? 'recorded' : undefined)}
        unmarkedLabel="no records"
        onSelect={onSelect}
      />
      <div className="flex flex-wrap justify-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          <span className="size-2.5 rounded-sm bg-primary/35 border border-primary outline-1 outline-dashed outline-offset-2 outline-primary" />
          Selected
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-primary/20 border border-primary" />
          Has records
        </span>
      </div>
      <select
        aria-label="Select tooth"
        value={selected ?? ''}
        onChange={(event) => onSelect(Number(event.target.value))}
        className="min-h-11 w-full max-w-xs rounded-md border bg-background px-2 text-sm lg:hidden"
      >
        <option disabled value="">
          Select tooth
        </option>
        {teeth.map(({ number, name }) => (
          <option key={number} value={number}>
            {number} · {name}
            {recorded.has(number) ? ' •' : ''}
          </option>
        ))}
      </select>
    </div>
  );
};

export default Odontogram;
