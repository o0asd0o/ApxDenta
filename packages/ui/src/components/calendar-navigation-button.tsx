import { cn, focusRing } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.HTMLAttributes<HTMLButtonElement> & {
  onClick: () => void;
  icon: React.ElementType;
  disabled?: boolean;
  ref?: React.Ref<HTMLButtonElement>;
};

export const NavigationButton: React.FC<Props> = ({
  onClick,
  icon,
  disabled,
  ref,
  ...props
}) => {
  const Icon = icon;

  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled}
      className={cn(
        'flex size-8 shrink-0 select-none items-center justify-center rounded-sm border p-1 outline-hidden transition sm:size-[30px]',
        'text-gray-600 hover:text-gray-800',
        'dark:text-gray-400 dark:hover:text-gray-200',
        'border-gray-300 dark:border-gray-800',
        'hover:bg-gray-50 active:bg-gray-100',
        'dark:hover:bg-gray-900 dark:active:bg-gray-800',
        'disabled:pointer-events-none',
        'disabled:border-gray-300 dark:disabled:border-gray-800',
        'disabled:text-gray-400 dark:disabled:text-gray-600',
        focusRing,
      )}
      onClick={onClick}
      {...props}
    >
      <Icon className="size-full shrink-0" />
    </button>
  );
};

NavigationButton.displayName = 'NavigationButton';
