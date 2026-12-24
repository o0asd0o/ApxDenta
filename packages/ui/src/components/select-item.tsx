import * as SelectPrimitives from '@radix-ui/react-select';
import { RiCheckLine } from '@remixicon/react';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentPropsWithoutRef<typeof SelectPrimitives.Item> & {
  icon?: React.ReactNode;
  ref?: React.Ref<React.ElementRef<typeof SelectPrimitives.Item>>;
};

export const SelectItem: React.FC<Props> = ({
  className,
  children,
  icon,
  ref,
  ...props
}) => {
  return (
    <SelectPrimitives.Item
      ref={ref}
      className={cn(
        'grid cursor-pointer grid-cols-[minmax(0,1fr)_20px] items-center gap-x-2 rounded-sm px-3 py-2 outline-hidden transition-colors data-[state=checked]:font-semibold sm:text-sm',
        'text-gray-900 dark:text-gray-50',
        'data-disabled:pointer-events-none data-disabled:text-gray-400 data-disabled:hover:bg-none dark:data-disabled:text-gray-600',
        'data-[state=checked]:bg-gray-100 dark:data-[state=checked]:bg-gray-900',
        'focus-visible:bg-gray-100 dark:focus-visible:bg-gray-900',
        'hover:bg-gray-100 dark:hover:bg-gray-900',
        className,
      )}
      {...props}
    >
      {icon ? (
        <span className="flex min-w-0 items-center gap-2">
          {icon}
          <span className="min-w-0 flex-1 truncate">
            <SelectPrimitives.ItemText>{children}</SelectPrimitives.ItemText>
          </span>
        </span>
      ) : (
        <span className="min-w-0 flex-1 truncate">
          <SelectPrimitives.ItemText>{children}</SelectPrimitives.ItemText>
        </span>
      )}
      <SelectPrimitives.ItemIndicator>
        <RiCheckLine
          className="size-5 shrink-0 text-gray-800 dark:text-gray-200"
          aria-hidden="true"
        />
      </SelectPrimitives.ItemIndicator>
    </SelectPrimitives.Item>
  );
};

SelectItem.displayName = 'SelectItem';
