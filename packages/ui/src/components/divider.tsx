import { cn } from '@repo/ui/lib/utils';
import React from 'react';

type Props = React.ComponentPropsWithoutRef<'div'> & {
  ref?: React.Ref<HTMLDivElement>;
};

const Divider: React.FC<Props> = ({ className, children, ref, ...props }) => {
  return (
    <div
      ref={ref}
      className={cn(
        'mx-auto my-6 flex w-full items-center justify-between gap-3 text-sm',
        'text-gray-500 dark:text-gray-500',
        className,
      )}
      tremor-id="tremor-raw"
      {...props}
    >
      {children ? (
        <>
          <div
            className={cn('h-[1px] w-full', 'bg-gray-200 dark:bg-gray-800')}
          />
          <div className="whitespace-nowrap text-inherit">{children}</div>
          <div
            className={cn('h-[1px] w-full', 'bg-gray-200 dark:bg-gray-800')}
          />
        </>
      ) : (
        <div className={cn('h-[1px] w-full', 'bg-gray-200 dark:bg-gray-800')} />
      )}
    </div>
  );
};

Divider.displayName = 'Divider';

export { Divider };
