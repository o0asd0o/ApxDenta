import { time } from '@repo/browser/portal';
import type React from 'react';

type Props = {
  day: string;
  duration: number;
  loading: boolean;
  error: boolean;
  slots: { startTime: Date }[];
  choice: string;
  setChoice: (key: string) => void;
};

const SlotPicker: React.FC<Props> = ({
  day,
  duration,
  loading,
  error,
  slots,
  choice,
  setChoice,
}) => (
  <>
    <h2>Available times</h2>
    <p>Philippine time · {Math.round(duration * 60)} minutes</p>
    {!day ? (
      <p>Select a date.</p>
    ) : loading ? (
      <p>Checking availability…</p>
    ) : error ? (
      <p role="alert">Could not load times. Try another date.</p>
    ) : !slots.length ? (
      <p>No openings. Try another day or dentist.</p>
    ) : (
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {slots.map((s) => (
          <button
            key={s.startTime.toISOString()}
            className="pp-btn secondary"
            type="button"
            aria-pressed={choice === s.startTime.toISOString()}
            onClick={() => setChoice(s.startTime.toISOString())}
          >
            {time(s.startTime)}
          </button>
        ))}
      </div>
    )}
  </>
);

export default SlotPicker;
