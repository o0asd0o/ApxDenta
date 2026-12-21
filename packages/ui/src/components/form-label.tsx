'use client';

import type * as LabelPrimitive from '@radix-ui/react-label';
import { Label } from '@repo/ui/components';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

import { useFormField } from './form-use-form-field';

type Props = React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> & {
  ref?: React.Ref<React.ElementRef<typeof LabelPrimitive.Root>>;
};

export const FormLabel: React.FC<Props> = ({ className, ref, ...props }) => {
  const { formItemId } = useFormField();

  return (
    <Label
      ref={ref}
      className={cn('text-xs', className)}
      htmlFor={formItemId}
      {...props}
    />
  );
};

FormLabel.displayName = 'FormLabel';
