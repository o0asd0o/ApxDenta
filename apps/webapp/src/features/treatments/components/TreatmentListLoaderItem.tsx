import { Skeleton, TableCell, TableRow } from '@repo/ui/components';
import React from 'react';

type Props = {
  key: string;
};

const TreatmentListLoaderItem: React.FC<Props> = ({ key }) => {
  return (
    <TableRow key={key}>
      <TableCell
        key={`${key}-select`}
        className="h-[54px] first:pl-3 last:pr-3 w-5"
      >
        <Skeleton className="size-4.5 rounded-sm" />
      </TableCell>
      <TableCell key={`${key}-name`} className="first:pl-3 last:pr-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-32 rounded" />
        </div>
      </TableCell>
      <TableCell key={`${key}-price`} className="first:pl-3 last:pr-3">
        <div className="flex items-center gap-1">
          <Skeleton className="h-4 w-32 rounded" />
        </div>
      </TableCell>
      <TableCell key={`${key}-duration`} className="first:pl-3 last:pr-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-24 rounded" />
        </div>
      </TableCell>
      <TableCell key={`${key}-type`} className="first:pl-3 last:pr-3 w-[80px]">
        <Skeleton className="h-6 w-20 rounded-full" />
      </TableCell>
      <TableCell key={`${key}-rating`} className="first:pl-3 last:pr-3">
        <div className="inline-flex items-center gap-1">
          <Skeleton className="size-4 rounded-full text-gray-500 " />
          <Skeleton className="h-4 w-8 rounded" />
        </div>
      </TableCell>
      <TableCell key={`${key}-reviews`} className="first:pl-3 last:pr-3">
        <Skeleton className="h-4 w-16 rounded" />
      </TableCell>
      <TableCell
        key={`${key}-actions`}
        className="first:pl-3 last:pr-3 w-[50px]"
      >
        <Skeleton className="h-8 w-8 rounded-full" />
      </TableCell>
    </TableRow>
  );
};

export default TreatmentListLoaderItem;
