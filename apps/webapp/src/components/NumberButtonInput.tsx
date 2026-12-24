import { Button } from '@repo/ui/components';
import { focusWithinInput, hasErrorInput } from '@repo/ui/lib/utils';
import { Minus, Plus } from 'lucide-react';
import type React from 'react';

import { cn } from '@/lib/utils';

import { useNumberButtonInput } from './useNumberButtonInput';

type Props = {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  unitLabel?: string;
  id?: string;
  name?: string;
  disabled?: boolean;
  hasError?: boolean;
  className?: string;
  inputClassName?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: React.AriaAttributes['aria-invalid'];
  decrementLabel?: string;
  incrementLabel?: string;
  onChange?: (value: number) => void;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  ref?: React.Ref<HTMLInputElement>;
};

const NumberButtonInput: React.FC<Props> = ({
  value,
  defaultValue,
  min = 0,
  max = 99_999,
  step = 1,
  unitLabel,
  id,
  name,
  disabled = false,
  hasError,
  className,
  inputClassName,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  decrementLabel = 'Decrease quantity',
  incrementLabel = 'Increase quantity',
  onChange,
  onBlur,
  ref,
}) => {
  const {
    resolvedValue,
    displayValue,
    decrement,
    increment,
    handleInputChange,
    handleBlur,
    handleKeyDown,
  } = useNumberButtonInput({
    value,
    defaultValue,
    min,
    max,
    step,
    disabled,
    onChange,
    onBlur,
  });

  const invalid = hasError ?? (ariaInvalid === true || ariaInvalid === 'true');

  const resolvedAriaLabel =
    ariaLabel ?? (id || ariaLabelledBy ? undefined : 'Quantity');

  return (
    <div
      className={cn(
        'flex w-full min-w-28 items-center justify-between gap-2 rounded-md border border-transparent bg-accent p-1 transition',
        focusWithinInput,
        invalid && hasErrorInput,
        disabled && 'opacity-60',
        className,
      )}
    >
      <Button
        type="button"
        variant="secondary"
        aria-label={decrementLabel}
        disabled={disabled || resolvedValue <= min}
        onClick={decrement}
        className="size-7 shrink-0 border-none p-0 text-gray-500 shadow-sm transition-all duration-150 ease-out active:scale-95 active:bg-gray-50 disabled:bg-white/60 disabled:text-gray-300 dark:text-gray-400 dark:disabled:bg-gray-950/60 dark:disabled:text-gray-600"
      >
        <Minus className="size-4" aria-hidden="true" />
      </Button>
      <div className="flex min-w-0 flex-1 items-center justify-center gap-1">
        <input
          ref={ref}
          id={id}
          name={name}
          type="text"
          role="spinbutton"
          inputMode="numeric"
          aria-label={resolvedAriaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          aria-invalid={ariaInvalid}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={resolvedValue}
          value={displayValue}
          disabled={disabled}
          onChange={handleInputChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className={cn(
            'w-full min-w-8 max-w-14 border-0 bg-transparent p-0 text-center text-sm font-medium tabular-nums text-foreground shadow-none outline-none focus:ring-0 disabled:cursor-not-allowed',
            inputClassName,
          )}
        />
        {unitLabel && (
          <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {unitLabel}
          </span>
        )}
      </div>
      <Button
        type="button"
        variant="secondary"
        aria-label={incrementLabel}
        disabled={disabled || resolvedValue >= max}
        onClick={increment}
        className="size-7 shrink-0 border-none p-0 text-primary shadow-sm transition-all duration-150 ease-out active:scale-95 active:bg-gray-50 disabled:bg-white/60 disabled:text-primary/40 dark:disabled:bg-gray-950/60"
      >
        <Plus className="size-4" aria-hidden="true" />
      </Button>
    </div>
  );
};

export default NumberButtonInput;
