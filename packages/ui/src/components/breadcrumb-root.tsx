import type * as React from 'react';

type Props = React.ComponentProps<'nav'>;

export const Breadcrumb: React.FC<Props> = (props) => {
  return <nav aria-label="breadcrumb" data-slot="breadcrumb" {...props} />;
};
