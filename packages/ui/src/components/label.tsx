import * as LabelPrimitives from '@radix-ui/react-label';
import { cn } from '@repo/ui/lib/utils';
import React from 'react';

type Props = React.ComponentPropsWithoutRef<typeof LabelPrimitives.Root> & {
  disabled?: boolean;
  ref?: React.Ref<React.ElementRef<typeof LabelPrimitives.Root>>;
};

const Label: React.FC<Props> = ({ className, disabled, ref, ...props }) => {
  return (
    <LabelPrimitives.Root
      ref={ref}
      className={cn(
        'text-sm leading-none',
        'text-gray-900 dark:text-gray-50',
        {
          'text-gray-400 dark:text-gray-600': disabled,
        },
        className,
      )}
      aria-disabled={disabled}
      tremor-id="tremor-raw"
      {...props}
    />
  );
};

Label.displayName = 'Label';

export { Label };
