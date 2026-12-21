'use client';

import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

import { FormItemContext } from './form-context';

type Props = React.HTMLAttributes<HTMLDivElement> & {
  ref?: React.Ref<HTMLDivElement>;
};

export const FormItem: React.FC<Props> = ({ className, ref, ...props }) => {
  const id = React.useId();

  return (
    <FormItemContext.Provider value={{ id }}>
      <div ref={ref} className={cn('space-y-2', className)} {...props} />
    </FormItemContext.Provider>
  );
};

FormItem.displayName = 'FormItem';
