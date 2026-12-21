'use client';

import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

import { useFormField } from './form-use-form-field';

type Props = React.HTMLAttributes<HTMLParagraphElement> & {
  ref?: React.Ref<HTMLParagraphElement>;
};

export const FormDescription: React.FC<Props> = ({
  className,
  ref,
  ...props
}) => {
  const { formDescriptionId } = useFormField();

  return (
    <p
      ref={ref}
      id={formDescriptionId}
      className={cn('text-[0.8rem] text-muted-foreground', className)}
      {...props}
    />
  );
};

FormDescription.displayName = 'FormDescription';
