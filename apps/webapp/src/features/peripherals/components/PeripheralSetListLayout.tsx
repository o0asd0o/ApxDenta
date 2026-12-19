import Paginate from '@/components/Paginate';
import type { PaginationState } from '@/components/__types';
import { DataTable } from '@/components/data-table/DataTable';
import type { SortingState } from '@tanstack/react-table';
import type { Dispatch, SetStateAction } from 'react';
import {
  useShowArchiveMultipleSetsAction,
  useShowArchiveSetAction,
} from '../__common/context/context';
import { getPeripheralSetColumns } from '../__set-columns';
import type { PeripheralSetColumnType } from '../__set-types';
import InventoryListLoaderItem from './InventoryListLoaderItem';

type Props = {
  rows: PeripheralSetColumnType[];
  count: number;
  loading: boolean;
  error: boolean;
  pagination: PaginationState;
  setPagination: Dispatch<SetStateAction<PaginationState>>;
  sorting: SortingState;
  setSorting: Dispatch<SetStateAction<SortingState>>;
  onShowView: (id: string) => void;
};
function PeripheralSetListLayout({
  rows,
  count,
  loading,
  error,
  pagination,
  setPagination,
  sorting,
  setSorting,
  onShowView,
}: Props) {
  const onShowArchiveSet = useShowArchiveSetAction();
  const onShowArchiveMultipleSets = useShowArchiveMultipleSetsAction();
  return (
    <div className="flex flex-col gap-4 flex-1 overflow-auto">
      <div>
        <DataTable
          variant="inventory"
          data={rows}
          emptyMessage={
            error
              ? 'Unable to load peripheral sets.'
              : 'No peripheral sets found.'
          }
          sort={{ sorting, setSorting }}
          loading={loading}
          columns={getPeripheralSetColumns({
            onShowView,
            onShowArchive: onShowArchiveSet,
          })}
          LoaderRow={InventoryListLoaderItem}
          loaderCount={pagination.pageSize}
          onDeleteItems={async (items, callback) => {
            const ids = items.map((item) => item.id);
            if (ids.length === 0) {
              callback();
              return;
            }
            onShowArchiveMultipleSets(ids, callback);
          }}
        />
      </div>
      {count > 0 && !loading && (
        <Paginate
          listCount={count}
          pagination={{ setState: setPagination, state: pagination }}
        />
      )}
    </div>
  );
}

export default PeripheralSetListLayout;
