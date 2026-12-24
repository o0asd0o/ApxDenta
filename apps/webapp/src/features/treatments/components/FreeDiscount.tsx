import { Input, Label, RadioGroup, RadioGroupItem } from '@repo/ui/components';
import React from 'react';

type Value = {
  type: 'TOTALLY_FREE' | 'FREE_UP_TO';
  amount?: number;
};

type Props = {
  value?: Value;
  onChange?: (value: Value) => void;
};

const FreeDiscount: React.FC<Props> = ({ value, onChange }) => {
  const [localValue, setLocalValue] = React.useState<Value | undefined>(value);
  const groupId = React.useId();
  const totallyFreeId = `${groupId}-totally-free`;
  const freeUpToId = `${groupId}-free-up-to`;

  return (
    <div className="flex min-h-9.5 flex-wrap items-center gap-2">
      <RadioGroup
        className="flex flex-wrap gap-x-4 gap-y-2"
        value={value?.type}
        onValueChange={(type) => {
          const typeValue = (type || localValue?.type || 'TOTALLY_FREE') as
            | 'TOTALLY_FREE'
            | 'FREE_UP_TO';

          const amountValue = typeValue === 'FREE_UP_TO' ? 0 : undefined;

          setLocalValue({ type: typeValue, amount: amountValue });
          onChange?.({ type: typeValue, amount: amountValue });
        }}
      >
        <div className="flex items-center gap-x-3">
          <RadioGroupItem value="TOTALLY_FREE" id={totallyFreeId} />
          <Label htmlFor={totallyFreeId} className="cursor-pointer">
            Totally free
          </Label>
        </div>
        <div className="flex items-center gap-x-3">
          <RadioGroupItem value="FREE_UP_TO" id={freeUpToId} />
          <Label htmlFor={freeUpToId} className="cursor-pointer">
            Free up to
          </Label>
        </div>
      </RadioGroup>
      {localValue?.type === 'FREE_UP_TO' && (
        <Input
          className="w-20"
          type="number"
          inputMode="numeric"
          min={0}
          value={localValue?.amount}
          onChange={(e) => {
            const value = e.target.value;
            setLocalValue((prev) => ({
              type: prev?.type || 'TOTALLY_FREE',
              amount: value ? Number(value) : undefined,
            }));
            onChange?.({
              type: localValue?.type || 'TOTALLY_FREE',
              amount: value ? Number(value) : undefined,
            });
          }}
        />
      )}
    </div>
  );
};

export default FreeDiscount;
