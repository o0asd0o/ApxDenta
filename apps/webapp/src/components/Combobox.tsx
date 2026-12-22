import {
  Button,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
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
  filter?: React.ComponentProps<typeof Command>['filter'];
  value?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
  dialogTitle?: string;
  popoverClassName?: string;
  itemClassName?: string;
  checkClassName?: string;
  triggerLabel?: React.ReactNode;
  'aria-label'?: string;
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
) => defaultFilter(keywords?.length ? keywords.join(' ') : value, search);

const combobox = <T extends string>(props: Props<T>) => {
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState(props.value);
  const titleRef = React.useRef<HTMLHeadingElement>(null);

  React.useEffect(() => {
    setValue(props.value);
  }, [props.value]);

  const selectedItem = props.items.find((item) => item.value === value);

  const trigger = (
    <Button
      type="button"
      variant="outline"
      id={props.id}
      disabled={props.disabled}
      aria-label={props['aria-label']}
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
  );

  const options = (
    <Command
      filter={props.filter ?? filterComboboxItem}
      defaultValue={selectedItem?.value}
      label={props.searchPlaceholder}
      className={cn(
        props.dialogTitle &&
          'min-h-0 bg-background [&_[data-slot=command-input-wrapper]]:h-12 [&_[data-slot=command-input-wrapper]]:shrink-0 [&_[data-slot=command-input-wrapper]]:px-5',
      )}
    >
      <CommandInput
        placeholder={props.searchPlaceholder || 'Search...'}
        className={cn('h-9', props.dialogTitle && 'text-base')}
      />
      <CommandList
        className={cn(
          props.dialogTitle && 'max-h-none flex-1 overscroll-contain p-1',
        )}
      >
        <CommandEmpty>{props.emptyText || 'No results found.'}</CommandEmpty>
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
                aria-current={item.value === value}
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
  );

  if (props.dialogTitle) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        <DialogContent
          aria-describedby={undefined}
          className="flex h-[90dvh] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-[calc(100%-2rem)]"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            titleRef.current?.focus();
          }}
        >
          <DialogTitle
            ref={titleRef}
            tabIndex={-1}
            className="px-5 pt-6 pb-3 pr-16 outline-none"
          >
            {props.dialogTitle}
          </DialogTitle>
          {options}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Popover open={open} modal={true} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        className={cn(
          'w-(--radix-popover-trigger-width) p-0',
          props.popoverClassName,
        )}
      >
        {options}
      </PopoverContent>
    </Popover>
  );
};

export const Combobox = combobox;

export default Combobox;
