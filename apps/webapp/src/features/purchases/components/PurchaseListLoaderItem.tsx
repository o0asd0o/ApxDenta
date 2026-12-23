import { Skeleton, TableCell, TableRow } from '@repo/ui/components';
import type React from 'react';

type Props = {
  id: string;
};

const PurchaseListLoaderItem: React.FC<Props> = ({ id }) => {
  return (
    <TableRow>
      <TableCell key={`${id}1`} className="first:pl-3 last:pr-3">
        <Skeleton className="h-3.5 w-28 rounded" />
      </TableCell>
      <TableCell key={`${id}2`} className="first:pl-3 last:pr-3">
        <Skeleton className="h-3.5 w-36 rounded" />
      </TableCell>
      <TableCell key={`${id}3`} className="first:pl-3 last:pr-3">
        <Skeleton className="h-3.5 w-24 rounded" />
      </TableCell>
      <TableCell key={`${id}4`} className="first:pl-3 last:pr-3">
        <Skeleton className="h-3.5 w-24 rounded" />
      </TableCell>
      <TableCell key={`${id}5`} className="first:pl-3 last:pr-3">
        <Skeleton className="h-3.5 w-20 rounded" />
      </TableCell>
      <TableCell key={`${id}6`} className="first:pl-3 last:pr-3">
        <Skeleton className="h-3.5 w-20 rounded" />
      </TableCell>
      <TableCell>
        <Skeleton className="size-4" />
      </TableCell>
    </TableRow>
  );
};

export default PurchaseListLoaderItem;
