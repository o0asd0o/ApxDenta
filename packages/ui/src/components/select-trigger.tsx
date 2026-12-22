import * as SelectPrimitives from '@radix-ui/react-select';
import { cn, hasErrorInput } from '@repo/ui/lib/utils';
import { ChevronDown } from 'lucide-react';
import * as React from 'react';

import { selectTriggerStyles } from './select-styles';

type Props = React.ComponentPropsWithoutRef<typeof SelectPrimitives.Trigger> & {
  hasError?: boolean;
  icon?: React.ReactNode;
  ref?: React.Ref<React.ElementRef<typeof SelectPrimitives.Trigger>>;
};

export const SelectTrigger: React.FC<Props> = ({
  className,
  hasError,
  children,
  icon,
  ref,
  ...props
}) => {
  return (
    <SelectPrimitives.Trigger
      ref={ref}
      className={cn(
        selectTriggerStyles,
        hasError ? hasErrorInput : '',
        className,
      )}
      tremor-id="tremor-raw"
      {...props}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2 text-left">
        {icon}
        <span className="truncate">{children}</span>
      </span>
      <SelectPrimitives.Icon asChild>
        <ChevronDown
          className={cn(
            'opacity-50 size-4.5 shrink-0 transition-all duration-200 ease-out group-data-[state=open]/trigger:rotate-180',
          )}
        />
      </SelectPrimitives.Icon>
    </SelectPrimitives.Trigger>
  );
};

SelectTrigger.displayName = 'SelectTrigger';
