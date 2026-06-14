import { Skeleton, TableCell, TableRow } from '@repo/ui/components';
import React from 'react';

type Props = {
  id: string;
};

const StockListLoaderItem: React.FC<Props> = ({ id }) => {
  return (
    <TableRow>
      <TableCell key={`${id}1`} className="first:pl-3 last:pr-3">
        <Skeleton className="size-4.5 w-full rounded" />
      </TableCell>
      <TableCell key={`${id}2`} className="first:pl-3 last:pr-3">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3.5 w-32 rounded" />
          <Skeleton className="h-3 w-20 rounded" />
        </div>
      </TableCell>
      <TableCell key={`${id}3`} className="first:pl-3 last:pr-3">
        <Skeleton className="h-4 w-28 rounded" />
      </TableCell>
      <TableCell key={`${id}4`} className="first:pl-3 last:pr-3">
        <Skeleton className="h-5 w-20 rounded-full" />
      </TableCell>
      <TableCell key={`${id}5`} className="first:pl-3 last:pr-3">
        <div className="flex flex-col gap-1">
          <Skeleton className="h-3.5 w-20 rounded" />
          <Skeleton className="h-3 w-16 rounded" />
        </div>
      </TableCell>
      <TableCell key={`${id}6`} className="first:pl-3 last:pr-3">
        <div className="flex flex-col gap-1">
          <Skeleton className="h-3.5 w-20 rounded" />
          <Skeleton className="h-3 w-24 rounded" />
        </div>
      </TableCell>
      <TableCell key={`${id}7`} className="first:pl-3 last:pr-3">
        <div className="flex flex-col gap-1">
          <Skeleton className="h-3.5 w-20 rounded" />
          <Skeleton className="h-3 w-24 rounded" />
        </div>
      </TableCell>
    </TableRow>
  );
};

export default StockListLoaderItem;
