import { Button } from '@repo/ui/components';
import { Plus } from 'lucide-react';
import type React from 'react';

import { SearchInput } from '@/components/SearchInput';

export const SearchBox: React.FC = () => {
  return (
    <div className="max-w-[340px] gap-2 hidden md:flex">
      <SearchInput placeholder="Search for anything here..." />
      <Button
        type="button"
        aria-label="Quick actions"
        className="size-10! px-2 rounded-full"
      >
        <Plus aria-hidden="true" />
      </Button>
    </div>
  );
};

export default SearchBox;
