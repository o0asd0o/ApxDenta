import { focusInput, hasErrorInput } from '@repo/ui/lib/utils';
import { tv } from 'tailwind-variants';

export const triggerStyles = tv({
  base: [
    'peer flex w-full cursor-pointer appearance-none items-center gap-x-2 truncate rounded-md border px-3 py-2 shadow-xs outline-hidden transition-all sm:text-sm',
    'bg-white dark:bg-gray-950',
    'border-gray-300 dark:border-gray-800',
    'text-gray-900 dark:text-gray-50',
    'placeholder-gray-400 dark:placeholder-gray-500',
    'hover:bg-gray-50 dark:hover:bg-gray-950/50',
    'disabled:pointer-events-none',
    'disabled:bg-gray-100 disabled:text-gray-400',
    'dark:disabled:border-gray-800 dark:disabled:bg-gray-800 dark:disabled:text-gray-500',
    focusInput,
  ],
  variants: {
    hasError: {
      true: hasErrorInput,
    },
  },
});
