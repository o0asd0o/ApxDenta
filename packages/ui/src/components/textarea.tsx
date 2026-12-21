import { cn, focusInput, hasErrorInput } from '@repo/ui/lib/utils';
import React from 'react';

type Props = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  hasError?: boolean;
  ref?: React.Ref<HTMLTextAreaElement>;
};

const Textarea: React.FC<Props> = ({ className, hasError, ref, ...props }) => {
  return (
    <textarea
      ref={ref}
      className={cn(
        'flex min-h-16 w-full rounded-md border px-3 py-1.5 shadow-xs outline-hidden transition-colors text-sm',
        'text-gray-900 dark:text-gray-50',
        'border-gray-300 dark:border-gray-800',
        'bg-white dark:bg-gray-950',
        'placeholder-gray-400 dark:placeholder-gray-500',
        'disabled:border-gray-300 disabled:bg-gray-100 disabled:text-gray-300',
        'dark:disabled:border-gray-700 dark:disabled:bg-gray-800 dark:disabled:text-gray-500',
        focusInput,
        hasError ? hasErrorInput : '',
        className,
      )}
      tremor-id="tremor-raw"
      {...props}
    />
  );
};

Textarea.displayName = 'Textarea';

export { Textarea, type Props as TextareaProps };
