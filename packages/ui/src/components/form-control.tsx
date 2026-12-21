'use client';

import { Slot } from '@radix-ui/react-slot';
import * as React from 'react';

import { useFormField } from './form-use-form-field';

type Props = React.ComponentPropsWithoutRef<typeof Slot> & {
  ref?: React.Ref<React.ElementRef<typeof Slot>>;
};

export const FormControl: React.FC<Props> = ({ ref, ...props }) => {
  const { error, formItemId, formDescriptionId, formMessageId } =
    useFormField();

  return (
    <Slot
      ref={ref}
      id={formItemId}
      aria-describedby={
        !error
          ? `${formDescriptionId}`
          : `${formDescriptionId} ${formMessageId}`
      }
      aria-invalid={!!error}
      {...props}
    />
  );
};

FormControl.displayName = 'FormControl';
