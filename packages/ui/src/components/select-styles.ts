import { cn, focusInput } from '@repo/ui/lib/utils';

export const selectTriggerStyles = [
  cn(
    'group/trigger flex w-full min-w-0 cursor-pointer select-none items-center justify-between gap-2 truncate rounded-sm border px-2.5 py-2 outline-hidden transition sm:text-sm',
    'border-gray-300 dark:border-gray-800',
    'text-gray-900 dark:text-gray-50',
    'data-placeholder:text-gray-500 dark:data-placeholder:text-gray-500',
    'bg-white dark:bg-gray-950',
    'hover:bg-gray-50 dark:hover:bg-gray-950/50',
    'data-disabled:cursor-not-allowed data-disabled:bg-gray-100 data-disabled:text-gray-400',
    'dark:data-disabled:border-gray-700 dark:data-disabled:bg-gray-800 dark:data-disabled:text-gray-500',
    focusInput,
  ),
];
