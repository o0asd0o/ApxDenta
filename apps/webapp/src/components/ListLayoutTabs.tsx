import { LayoutGrid, ListIcon } from 'lucide-react';
import type React from 'react';

import type { PaginationState } from './__types';
import PillTabs from './PillTabs';

type Props = {
  ariaLabel: string;
  layoutTab: 'card' | 'list';
  setLayoutTab: (value: 'card' | 'list') => void;
  setPagination: React.Dispatch<React.SetStateAction<PaginationState>>;
};

const ListLayoutTabs: React.FC<Props> = ({
  ariaLabel,
  layoutTab,
  setLayoutTab,
  setPagination,
}) => (
  <PillTabs
    ariaLabel={ariaLabel}
    className="max-sm:h-auto [&>button]:max-sm:min-h-11 [&>button]:max-sm:min-w-11"
    selectedTab={layoutTab}
    onChangeTab={(value) => {
      setPagination({
        current: 1,
        pageSize: value === 'card' ? 12 : 10,
      });
      setLayoutTab(value);
    }}
    defaultSelectedTab="list"
    tabs={[
      {
        label: (
          <>
            <ListIcon aria-hidden="true" className="size-4" />
            <span className="sr-only">List view</span>
          </>
        ),
        value: 'list',
      },
      {
        label: (
          <>
            <LayoutGrid aria-hidden="true" className="size-4" />
            <span className="sr-only">Card view</span>
          </>
        ),
        value: 'card',
      },
    ]}
  />
);

export default ListLayoutTabs;
