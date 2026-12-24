import React from 'react';

type Options = {
  value?: number;
  defaultValue?: number;
  min: number;
  max: number;
  step: number;
  disabled: boolean;
  onChange?: (value: number) => void;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
};

const normalizeValue = (
  value: number | undefined,
  min: number,
  max: number,
) => {
  if (value === undefined || !Number.isFinite(value)) {
    return min;
  }

  return Math.min(max, Math.max(min, Math.trunc(value)));
};

const resolveStepKey = (
  key: string,
  current: number,
  step: number,
  min: number,
  max: number,
) => {
  switch (key) {
    case 'ArrowUp':
      return current + step;
    case 'ArrowDown':
      return current - step;
    case 'Home':
      return min;
    case 'End':
      return max;
    default:
      return undefined;
  }
};

export const useNumberButtonInput = ({
  value,
  defaultValue,
  min,
  max,
  step,
  disabled,
  onChange,
  onBlur,
}: Options) => {
  const isControlled = value !== undefined;

  const [internalValue, setInternalValue] = React.useState<number>(() =>
    normalizeValue(value ?? defaultValue, min, max),
  );

  const [draft, setDraft] = React.useState<string | null>(null);

  const resolvedValue = normalizeValue(
    isControlled ? value : internalValue,
    min,
    max,
  );

  const commitValue = (nextValue: number) => {
    const safeValue = normalizeValue(nextValue, min, max);
    setDraft(null);

    if (!isControlled) {
      setInternalValue(safeValue);
    }

    onChange?.(safeValue);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;

    if (raw === '' || (min < 0 && raw === '-')) {
      setDraft(raw);

      return;
    }

    if (!(min < 0 ? /^-?\d+$/ : /^\d+$/).test(raw)) {
      return;
    }

    const parsed = Number(raw);

    if (!Number.isFinite(parsed)) {
      return;
    }

    if (parsed < min) {
      setDraft(raw);

      return;
    }

    commitValue(parsed);
  };

  const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    if (draft !== null) {
      const parsed = draft === '' || draft === '-' ? min : Number(draft);
      commitValue(Number.isFinite(parsed) ? parsed : min);
    }

    onBlur?.(event);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) {
      return;
    }

    const nextValue = resolveStepKey(event.key, resolvedValue, step, min, max);

    if (nextValue !== undefined) {
      event.preventDefault();
      commitValue(nextValue);
    }
  };

  return {
    resolvedValue,
    displayValue: draft ?? String(resolvedValue),
    decrement: () => commitValue(resolvedValue - step),
    increment: () => commitValue(resolvedValue + step),
    handleInputChange,
    handleBlur,
    handleKeyDown,
  };
};
