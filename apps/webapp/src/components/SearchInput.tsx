import { Input } from '@repo/ui/components';
import type React from 'react';
import type { ComponentProps } from 'react';

type Props = Omit<ComponentProps<typeof Input>, 'type' | 'inputClassName'>;

export const SearchInput: React.FC<Props> = (props) => {
  return (
    <Input
      {...props}
      type="search"
      inputClassName="shadow-none rounded-full bg-[#F5F6FA]"
    />
  );
};

export default SearchInput;
