import * as React from 'react';

type Props = React.ComponentProps<'li'>;

export const PaginationItem: React.FC<Props> = (props) => {
  return <li data-slot="pagination-item" {...props} />;
};
