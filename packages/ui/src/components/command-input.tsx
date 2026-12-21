'use client';

import { RiLoader2Fill } from '@remixicon/react';
import { cn } from '@repo/ui/lib/utils';
import { Command as CommandPrimitive } from 'cmdk';
import { SearchIcon } from 'lucide-react';
import * as React from 'react';

type Props = React.ComponentProps<typeof CommandPrimitive.Input> & {
  loading?: boolean;
};

export const CommandInput: React.FC<Props> = ({
  className,
  loading,
  ...props
}) => {
  return (
    <div
      data-slot="command-input-wrapper"
      className="flex h-9 items-center gap-2 border-b px-3"
    >
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(
          'placeholder:text-muted-foreground flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        {...props}
      />
      {loading && (
        <RiLoader2Fill
          className="size-4 shrink-0 animate-spin"
          aria-hidden="true"
        />
      )}
      {!loading && <SearchIcon className="size-4 shrink-0 opacity-50" />}
    </div>
  );
};
