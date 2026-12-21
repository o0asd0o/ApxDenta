import * as SwitchPrimitives from '@radix-ui/react-switch';
import { cn, focusRing } from '@repo/ui/lib/utils';
import React from 'react';
import { type VariantProps, tv } from 'tailwind-variants';

const switchVariants = tv({
  slots: {
    root: [
      'group relative isolate inline-flex shrink-0 cursor-pointer items-center rounded-full p-0.5 shadow-inner outline-hidden ring-1 ring-inset transition-all',
      'bg-gray-200 dark:bg-gray-950',
      'ring-black/5 dark:ring-gray-800',
      'data-[state=checked]:bg-primary-500 dark:data-[state=checked]:bg-primary-500',
      'data-disabled:cursor-default',
      'data-disabled:data-[state=checked]:bg-primary-200',
      'data-disabled:data-[state=checked]:ring-gray-300',
      'dark:data-disabled:data-[state=checked]:ring-gray-900',
      'dark:data-disabled:data-[state=checked]:bg-primary-900',
      'data-disabled:data-[state=unchecked]:ring-gray-300',
      'data-disabled:data-[state=unchecked]:bg-gray-100',
      'dark:data-disabled:data-[state=unchecked]:ring-gray-700',
      'dark:data-disabled:data-[state=unchecked]:bg-gray-800',
      focusRing,
    ],
    thumb: [
      'pointer-events-none relative inline-block transform appearance-none rounded-full border-none shadow-lg outline-hidden transition-all duration-150 ease-in-out focus:border-none focus:outline-hidden focus:outline-transparent',
      'bg-white dark:bg-gray-50',
      'group-data-disabled:shadow-none',
      'group-data-disabled:bg-gray-50 dark:group-data-disabled:bg-gray-500',
    ],
  },
  variants: {
    size: {
      default: {
        root: 'h-5 w-9',
        thumb:
          'h-4 w-4 data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0',
      },
      small: {
        root: 'h-4 w-7',
        thumb:
          'h-3 w-3 data-[state=checked]:translate-x-3 data-[state=unchecked]:translate-x-0',
      },
    },
  },
  defaultVariants: {
    size: 'default',
  },
});

type Props = Omit<
  React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root>,
  'asChild'
> &
  VariantProps<typeof switchVariants> & {
    ref?: React.Ref<React.ElementRef<typeof SwitchPrimitives.Root>>;
  };

const Switch: React.FC<Props> = ({ className, size, ref, ...props }) => {
  const { root, thumb } = switchVariants({ size });

  return (
    <SwitchPrimitives.Root
      ref={ref}
      className={cn(root(), className)}
      tremor-id="tremor-raw"
      {...props}
    >
      <SwitchPrimitives.Thumb className={cn(thumb())} />
    </SwitchPrimitives.Root>
  );
};

Switch.displayName = 'Switch';

export { Switch };
