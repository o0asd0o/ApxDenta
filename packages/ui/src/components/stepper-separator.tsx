import type { VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { classForSeparator } from './stepper-classes';

type Props = {
  isLast: boolean;
  state: string;
  disabled?: boolean;
} & VariantProps<typeof classForSeparator>;

export const StepperSeparator: React.FC<Props> = ({
  orientation,
  isLast,
  labelOrientation,
  state,
  disabled,
}) => {
  if (isLast) {
    return null;
  }

  return (
    <div
      date-component="stepper-separator"
      data-orientation={orientation}
      data-state={state}
      data-disabled={disabled}
      className={classForSeparator({ orientation, labelOrientation })}
    />
  );
};
