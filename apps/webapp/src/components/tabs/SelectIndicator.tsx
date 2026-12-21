import { cn } from '@repo/ui/lib/utils';
import React from 'react';

type Props = {
  className?: string;
};

const SelectIndicator: React.FC<Props> = ({ className }) => {
  return (
    <div
      className={cn(
        'bg-primary h-[2px] bottom-[-1px] absolute transition-[translate,width] duration-200 ease-in-out translate-x-[var(--indicator-left)] w-[var(--indicator-width)] rounded-t-xs left-0',
        className,
      )}
    />
  );
};

export default SelectIndicator;
