import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components';
import { Clock8 } from 'lucide-react';
import React, { useMemo } from 'react';

import { getTimeIntervalItems } from '@/lib/dates';
import { cn } from '@/lib/utils';

const data = getTimeIntervalItems();

type TimeProps = {
  onSelect: (value: number) => void;
  error?: string;
  value?: number;
  disabledGt?: number;
  disabledLt?: number;
  minValue?: number;
  maxValue?: number;
};

const TimeSelector: React.FC<TimeProps> = ({
  onSelect,
  value,
  disabledGt,
  disabledLt,
  minValue,
  maxValue,
  error,
}) => {
  const list = useMemo(() => {
    return data
      .filter((item) => minValue === undefined || item.value >= minValue)
      .filter((item) => maxValue === undefined || item.value <= maxValue)
      .filter((item) => disabledGt === undefined || item.value < disabledGt)
      .filter((item) => disabledLt === undefined || item.value > disabledLt);
  }, [disabledGt, disabledLt, maxValue, minValue]);

  return (
    <Select
      value={value === undefined ? undefined : String(value)}
      onValueChange={(v) => onSelect(Number.parseInt(v))}
    >
      <SelectTrigger
        icon={
          <Clock8 className="xs:block hidden opacity-50 size-4 text-[11px] xs:text-xs" />
        }
        className={cn(
          'mb-0 w-[94px] xs:w-[130px] px-1.5 xs:p-2 flex h-[32px] [&>span]:text-[12px] xs:[&>span]:text-[13px]',
          error && 'border-rose-500 focus:border-rose-500',
        )}
      >
        <SelectValue placeholder="Pick time" />
      </SelectTrigger>
      <SelectContent>
        {list.map((item) => (
          <SelectItem key={item.value} value={String(item.value)}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default TimeSelector;
