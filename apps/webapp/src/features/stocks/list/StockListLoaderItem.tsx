import { Skeleton, TableCell, TableRow } from '@repo/ui/components';
import React from 'react';

type Props = {
  id: string;
};

const StockListLoaderItem: React.FC<Props> = ({ id }) => {
  return (
    <TableRow>
      <TableCell key={`${id}1`} className="first:pl-3 last:pr-3">
        <div className="flex items-center gap-3">
          <Skeleton className="size-9 shrink-0 rounded-lg" />
          <Skeleton className="h-3.5 w-32 rounded" />
        </div>
      </TableCell>
      <TableCell key={`${id}2`} className="first:pl-3 last:pr-3">
        <Skeleton className="h-3.5 w-28 rounded" />
      </TableCell>
      <TableCell key={`${id}3`} className="first:pl-3 last:pr-3">
        <Skeleton className="h-3.5 w-20 rounded" />
      </TableCell>
      <TableCell key={`${id}4`} className="first:pl-3 last:pr-3">
        <Skeleton className="h-3.5 w-24 rounded" />
      </TableCell>
      <TableCell key={`${id}5`} className="first:pl-3 last:pr-3">
        <Skeleton className="h-3.5 w-10 rounded" />
      </TableCell>
      <TableCell key={`${id}6`} className="first:pl-3 last:pr-3">
        <Skeleton className="h-3.5 w-20 rounded" />
      </TableCell>
      <TableCell key={`${id}7`} className="first:pl-3 last:pr-3">
        <Skeleton className="h-3.5 w-16 rounded" />
      </TableCell>
      <TableCell>
        <Skeleton className="size-4" />
      </TableCell>
    </TableRow>
  );
};

export default StockListLoaderItem;
