import {
  Button,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@repo/ui/components';
import { focusInput } from '@repo/ui/lib/utils';
import { defaultFilter } from 'cmdk';
import { Check, ChevronDown } from 'lucide-react';
import * as React from 'react';

import { cn } from '@/lib/utils';

type ComboboxItem<T extends string> = {
  value: T;
  label: React.JSX.Element | string;
  triggerLabel?: React.ReactNode;
  labelRaw?: string;
  keywords?: string[];
};

type Props<T extends string> = {
  items: ComboboxItem<T>[];
  value?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
  itemClassName?: string;
  checkClassName?: string;
  triggerLabel?: React.ReactNode;
  'aria-invalid'?: React.AriaAttributes['aria-invalid'];
  'aria-describedby'?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
};

const filterComboboxItem = (
  value: string,
  search: string,
  keywords?: string[],
) => {
  if (keywords && keywords.length > 0) {
    return defaultFilter(keywords.join(' '), search);
  }

  return defaultFilter(value, search);
};

const combobox = <T extends string>(props: Props<T>) => {
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState(props.value);

  React.useEffect(() => {
    setValue(props.value);
  }, [props.value]);

  const selectedItem = React.useMemo(
    () => props.items.find((item) => item.value === value),
    [props.items, value],
  );

  return (
    <Popover open={open} modal={true} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          id={props.id}
          disabled={props.disabled}
          aria-invalid={props['aria-invalid']}
          aria-describedby={props['aria-describedby']}
          aria-expanded={open}
          className={cn(
            'w-full justify-between gap-2 rounded-sm text-gray-900 border-gray-300 active:scale-100 dark:border-gray-800',
            !value && 'text-gray-400',
            focusInput,
            props.className,
          )}
        >
          <span className="flex min-w-0 flex-1 items-center truncate text-left">
            {props.triggerLabel ??
              (selectedItem
                ? (selectedItem.triggerLabel ?? selectedItem.label)
                : props.placeholder || 'Select item...')}
          </span>
          <ChevronDown
            className={cn(
              'shrink-0 opacity-50 size-5 transition-all duration-200 ease-out',
              open && 'rotate-180',
            )}
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) p-0">
        <Command filter={filterComboboxItem}>
          <CommandInput
            placeholder={props.searchPlaceholder || 'Search...'}
            className="h-9"
          />
          <CommandList>
            <CommandEmpty>
              {props.emptyText || 'No results found.'}
            </CommandEmpty>
            <CommandGroup>
              {props.items.map((item) => {
                const keywords = [
                  ...(item.labelRaw ? [item.labelRaw] : []),
                  ...(item.keywords ?? []),
                ].filter(Boolean);

                return (
                  <CommandItem
                    key={item.value}
                    value={item.value}
                    keywords={keywords.length > 0 ? keywords : undefined}
                    className={props.itemClassName}
                    onSelect={() => {
                      props.onChange?.(item.value);
                      setValue(item.value);
                      setOpen(false);
                    }}
                  >
                    <div className="min-w-0 flex-1">{item.label}</div>
                    <Check
                      className={cn(
                        'size-4 shrink-0',
                        value === item.value ? 'opacity-100' : 'opacity-0',
                        props.checkClassName,
                      )}
                    />
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export const Combobox = combobox;

export default Combobox;
