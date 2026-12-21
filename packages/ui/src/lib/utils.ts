import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const focusInput = [
  'focus:ring-2',
  'focus:ring-primary-200 focus:dark:ring-primary-700/30',
  'focus:border-primary-500 focus:dark:border-primary-700',
];

export const focusWithinInput = [
  'focus-within:ring-2',
  'focus-within:ring-primary-200 focus-within:dark:ring-primary-700/30',
  'focus-within:border-primary-500 focus-within:dark:border-primary-700',
];

export const focusRing = [
  'outline outline-offset-2 outline-0 focus-visible:outline-2',
  'outline-primary-500 dark:outline-primary-500',
];

export const hasErrorInput = [
  'ring-2',
  'border-red-500 dark:border-red-700',
  'ring-red-200 dark:ring-red-700/30',
];
