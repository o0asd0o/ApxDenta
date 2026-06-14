import { cn } from '@/lib/utils';
import { Button, Input } from '@repo/ui/components';
import { Minus, Plus } from 'lucide-react';
import React from 'react';
import type { StockQuantityStepperProps } from '../__types';

const clampValue = (value: number, min: number, max: number) => {
  return Math.min(max, Math.max(min, value));
};

export const StockQuantityStepper: React.FC<StockQuantityStepperProps> = ({
  value,
  min = 0,
  max = 99_999,
  step = 1,
  unitLabel,
  className,
  inputClassName,
  disabled,
  onChange,
}) => {
  const [internalValue, setInternalValue] = React.useState<number>(value ?? min);

  React.useEffect(() => {
    if (value == null) {
      return;
    }

    setInternalValue(clampValue(Math.trunc(value), min, max));
  }, [max, min, value]);

  const resolvedValue = value ?? internalValue;

  const commitValue = (nextValue: number) => {
    const safeValue = clampValue(Math.trunc(nextValue), min, max);

    if (value == null) {
      setInternalValue(safeValue);
    }

    onChange?.(safeValue);
  };

  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-2xl border border-primary-100 bg-white p-2 shadow-sm',
        className,
      )}
    >
      <Button
        type="button"
        variant="outline"
        disabled={disabled || resolvedValue <= min}
        onClick={() => commitValue(resolvedValue - step)}
        className="size-9 rounded-xl border-primary-100 bg-primary-50/70 p-0 text-primary hover:bg-primary-100"
      >
        <Minus className="size-4" />
      </Button>

      <div className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-muted/25 px-3 py-1.5">
        <Input
          type="number"
          value={resolvedValue}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          enableStepper={false}
          inputMode="numeric"
          className="w-auto"
          inputClassName={cn(
            'h-8 w-20 border-none bg-transparent p-0 text-center text-base font-semibold shadow-none focus-visible:ring-0',
            inputClassName,
          )}
          onChange={(event) => {
            const nextValue = Number(event.target.value);

            if (Number.isNaN(nextValue)) {
              return;
            }

            commitValue(nextValue);
          }}
        />

        {unitLabel ? (
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {unitLabel}
          </span>
        ) : null}
      </div>

      <Button
        type="button"
        variant="outline"
        disabled={disabled || resolvedValue >= max}
        onClick={() => commitValue(resolvedValue + step)}
        className="size-9 rounded-xl border-primary-100 bg-white p-0 text-primary hover:bg-primary-50"
      >
        <Plus className="size-4" />
      </Button>
    </div>
  );
};
