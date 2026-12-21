'use client';

import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

import { useFormField } from './form-use-form-field';

type Props = React.HTMLAttributes<HTMLParagraphElement> & {
  ref?: React.Ref<HTMLParagraphElement>;
};

export const FormMessage: React.FC<Props> = ({
  className,
  children,
  ref,
  ...props
}) => {
  const { error, formMessageId } = useFormField();
  const body = error ? String(error?.message ?? '') : children;

  if (!body) {
    return null;
  }

  return (
    <p
      ref={ref}
      id={formMessageId}
      className={cn('text-[0.8rem] font-medium text-destructive', className)}
      {...props}
    >
      {body}
    </p>
  );
};

FormMessage.displayName = 'FormMessage';
