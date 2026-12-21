import { Button, Input } from '@repo/ui/components';
import { Minus, Plus } from 'lucide-react';
import React from 'react';

import { cn } from '@/lib/utils';

import type { StockQuantityStepperProps } from '../__types';

type Props = StockQuantityStepperProps;

const clampValue = (value: number, min: number, max: number) => {
  return Math.min(max, Math.max(min, value));
};

export const StockQuantityStepper: React.FC<Props> = ({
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
  const [internalValue, setInternalValue] = React.useState<number>(
    value ?? min,
  );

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
    <div className={cn('inline-flex items-center gap-1', className)}>
      <Button
        type="button"
        variant="outline"
        aria-label="Decrease quantity"
        disabled={disabled || resolvedValue <= min}
        onClick={() => commitValue(resolvedValue - step)}
        className="size-8 rounded-md border-border p-0 text-primary"
      >
        <Minus className="size-4" />
      </Button>

      <div className="flex min-w-0 items-center justify-center gap-1">
        <Input
          type="number"
          aria-label="Quantity"
          value={resolvedValue}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          enableStepper={false}
          inputMode="numeric"
          className="w-auto"
          inputClassName={cn(
            'h-8 w-12 border-none bg-muted/50 p-0 text-center text-sm font-semibold shadow-none',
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
        aria-label="Increase quantity"
        disabled={disabled || resolvedValue >= max}
        onClick={() => commitValue(resolvedValue + step)}
        className="size-8 rounded-md border-border p-0 text-primary"
      >
        <Plus className="size-4" />
      </Button>
    </div>
  );
};

export default StockQuantityStepper;
