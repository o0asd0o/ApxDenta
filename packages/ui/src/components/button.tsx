import { Slot } from '@radix-ui/react-slot';
import { RiLoader2Fill } from '@remixicon/react';
import { cn, focusRing } from '@repo/ui/lib/utils';
import React from 'react';
import { type VariantProps, tv } from 'tailwind-variants';

const buttonVariants = tv({
  base: [
    'relative inline-flex items-center justify-center whitespace-nowrap rounded-md border px-3 py-2 text-center text-sm font-medium transition-all duration-150 ease-in-out',
    'active:scale-[0.96]',
    'disabled:pointer-events-none disabled:shadow-none disabled:cursor-not-allowed',
    focusRing,
  ],
  variants: {
    variant: {
      success: [
        'border-transparent',
        'text-white dark:text-white',
        'bg-green-600 dark:bg-green-600',
        'hover:bg-green-700 dark:hover:bg-green-700 hover:shadow-md',
        'focus-visible:ring-2 focus-visible:ring-green-500/50 focus-visible:ring-offset-2',
        'disabled:bg-green-400 disabled:text-white',
        'disabled:dark:bg-green-800 disabled:dark:text-green-500',
      ],
      primary: [
        'border-transparent',
        'text-white dark:text-white',
        'bg-primary-500 dark:bg-primary-500',
        'hover:bg-primary-600 dark:hover:bg-primary-600 hover:shadow-md',
        'focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2',
        'disabled:bg-primary-300 disabled:text-white',
        'disabled:dark:bg-primary-800 disabled:dark:text-primary-400',
      ],
      secondary: [
        'border-primary-200 dark:border-primary-800',
        'text-primary-500 dark:text-primary-50',
        'bg-white dark:bg-gray-950',
        'hover:bg-primary-50 dark:hover:bg-gray-900/60 hover:border-primary-300 dark:hover:border-primary-700',
        'focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2',
        'disabled:text-primary-400',
        'disabled:dark:text-primary-600',
      ],
      light: [
        'shadow-none',
        'border-transparent',
        'text-gray-900 dark:text-gray-50',
        'bg-gray-200 dark:bg-gray-900',
        'hover:bg-gray-300/70 dark:hover:bg-gray-800/80 hover:shadow-sm',
        'focus-visible:ring-2 focus-visible:ring-gray-400/50 focus-visible:ring-offset-2',
        'disabled:bg-gray-100 disabled:text-gray-400',
        'disabled:dark:bg-gray-800 disabled:dark:text-gray-600',
      ],
      outline: [
        'border border-input bg-background',
        'hover:bg-accent hover:text-accent-foreground hover:border-accent-foreground/20',
        'focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2',
      ],
      ghost: [
        'shadow-none',
        'border-transparent',
        'text-gray-900 dark:text-gray-50',
        'bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800/80',
        'focus-visible:ring-2 focus-visible:ring-gray-400/50 focus-visible:ring-offset-2',
        'disabled:text-gray-400',
        'disabled:dark:text-gray-600',
      ],
      destructive: [
        'text-white',
        'border-transparent',
        'bg-red-600 dark:bg-red-700',
        'hover:bg-red-700 dark:hover:bg-red-600 hover:shadow-md',
        'focus-visible:ring-2 focus-visible:ring-red-500/50 focus-visible:ring-offset-2',
        'disabled:bg-red-300 disabled:text-white',
        'disabled:dark:bg-red-950 disabled:dark:text-red-400',
      ],
    },
  },
  defaultVariants: {
    variant: 'primary',
  },
});

type Props = React.ComponentPropsWithoutRef<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    isLoading?: boolean;
    loadingText?: string;
    ref?: React.Ref<HTMLButtonElement> | React.LegacyRef<HTMLButtonElement>;
  };

const Button: React.FC<Props> = ({
  asChild,
  isLoading = false,
  loadingText,
  className,
  disabled,
  variant,
  children,
  ref,
  ...props
}) => {
  const Component = asChild ? Slot : 'button';

  return (
    <Component
      ref={ref as any}
      className={cn(buttonVariants({ variant }), className)}
      disabled={disabled || isLoading}
      tremor-id="tremor-raw"
      {...props}
    >
      {isLoading ? (
        <span className="pointer-events-none flex shrink-0 items-center justify-center gap-1.5">
          <RiLoader2Fill
            className="size-4 shrink-0 animate-spin"
            aria-hidden="true"
          />
          <span className="sr-only">
            {loadingText ? loadingText : 'Loading'}
          </span>
          {loadingText ? loadingText : children}
        </span>
      ) : (
        children
      )}
    </Component>
  );
};

Button.displayName = 'Button';

export { Button, type Props as ButtonProps, buttonVariants };
