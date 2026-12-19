import { SearchInput } from '@/components/SearchInput';
import { Button } from '@repo/ui/components';
import { Plus } from 'lucide-react';

export const SearchBox = () => {
  return (
    <div className="max-w-[340px] gap-2 hidden md:flex">
      <SearchInput placeholder="Search for anything here..." />
      <Button className="size-10! px-2 rounded-full">
        <Plus />
      </Button>
    </div>
  );
};
