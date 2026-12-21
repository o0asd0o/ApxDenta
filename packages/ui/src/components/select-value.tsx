import * as SelectPrimitives from '@radix-ui/react-select';
import * as React from 'react';

type Props = React.ComponentProps<typeof SelectPrimitives.Value>;

export const SelectValue: React.FC<Props> = (props) => {
  return <SelectPrimitives.Value data-slot="select" {...props} />;
};
