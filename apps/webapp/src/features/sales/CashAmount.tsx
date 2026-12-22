import type React from 'react';

import { money } from '../accounts/__helpers';
import { field } from './__helpers';

type Props = {
  amount: string;
  setAmount: (amount: string) => void;
  presets: number[];
  due: string;
  change: number;
};

const CashAmount: React.FC<Props> = ({
  amount,
  setAmount,
  presets,
  due,
  change,
}) => {
  return (
    <>
      <label className="block">
        Amount received (₱)
        <input
          type="number"
          step="0.01"
          min={due}
          className={field}
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        {presets.map((value) => (
          <button
            type="button"
            className="rounded-md border bg-white px-2 py-1"
            key={value}
            onClick={() => setAmount(String(value))}
          >
            {money(value, true)}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {change < 0 ? 'Short by ' : 'Change '}
        {money(Math.abs(change) / 100, true)}
      </p>
    </>
  );
};

export default CashAmount;
