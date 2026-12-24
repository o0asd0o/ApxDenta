import { Input } from '@repo/ui/components';
import type React from 'react';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

type Props = Omit<ComponentProps<typeof Input>, 'type'>;

export const SearchInput: React.FC<Props> = ({ inputClassName, ...props }) => {
  return (
    <Input
      {...props}
      type="search"
      inputClassName={cn(
        'shadow-none rounded-full bg-[#F5F6FA]',
        inputClassName,
      )}
    />
  );
};

export default SearchInput;
