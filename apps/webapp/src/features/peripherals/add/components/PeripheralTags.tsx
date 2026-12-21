import {
  FormControl,
  FormDescription,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui/components';
import { CornerDownLeft, Tag, X } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';
import type { ControllerRenderProps } from 'react-hook-form';

import {
  PERIPHERAL_TAGS_MAX,
  type PeripheralProductFormValues,
} from '../form-schema';

type Props = {
  field: ControllerRenderProps<PeripheralProductFormValues, 'tags'>;
  disabled?: boolean;
};

function splitTags(value: string) {
  const tags = new Map<string, string>();

  for (const part of value.split(',')) {
    const tag = part.trim();
    const key = tag.toLowerCase();

    if (tag && !tags.has(key)) tags.set(key, tag);
  }

  return [...tags.values()];
}

export const PeripheralTags: React.FC<Props> = ({ field, disabled }) => {
  const [draft, setDraft] = useState('');
  const tags = splitTags(field.value ?? '');
  const next = splitTags([...tags, draft].join(','));
  const value = next.join(', ');
  const tooLong = value.length > PERIPHERAL_TAGS_MAX;

  function add() {
    if (tooLong) return;

    if (next.length > tags.length) field.onChange(value);
    setDraft('');
  }

  return (
    <FormItem>
      <FormLabel>Tags</FormLabel>
      <div className="group/tags flex items-center gap-2">
        <Tag className="size-4 shrink-0 text-gray-600" aria-hidden />
        <FormControl>
          <Input
            ref={field.ref}
            value={draft}
            disabled={disabled}
            className="min-w-0 flex-1"
            inputClassName="h-8 border-0 bg-transparent p-0 text-sm shadow-none focus:ring-0"
            placeholder="Add tags"
            autoComplete="off"
            enterKeyHint="enter"
            onChange={(event) => setDraft(event.target.value)}
            onBlur={field.onBlur}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || event.nativeEvent.isComposing)
                return;
              event.preventDefault();
              add();
            }}
          />
        </FormControl>
        <button
          type="button"
          aria-label="Add tag"
          title="Add tag (Enter)"
          disabled={disabled || !draft.trim() || tooLong}
          className="invisible -mr-1.5 flex size-8 shrink-0 items-center justify-center rounded-md text-primary group-focus-within/tags:visible enabled:hover:bg-primary/8"
          onMouseDown={(event) => event.preventDefault()}
          onClick={add}
        >
          <CornerDownLeft className="size-4" aria-hidden />
        </button>
      </div>
      <FormDescription
        className={tooLong ? 'text-xs text-destructive' : 'sr-only'}
      >
        {tooLong
          ? `Tags can contain up to ${PERIPHERAL_TAGS_MAX} characters in total.`
          : 'Press Enter to add a tag.'}
      </FormDescription>
      {tags.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Added tags">
          {tags.map((tag) => (
            <li
              key={tag}
              className="flex max-w-full items-center gap-1 rounded-md bg-primary/8 pl-2 text-xs font-medium text-primary-700"
            >
              <span className="min-w-0 py-1 [overflow-wrap:anywhere]">
                {tag}
              </span>
              <button
                type="button"
                aria-label={`Remove ${tag}`}
                className="grid size-6 shrink-0 place-items-center rounded-md hover:bg-primary-100"
                disabled={disabled}
                onClick={() =>
                  field.onChange(tags.filter((item) => item !== tag).join(', '))
                }
              >
                <X className="size-3.5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      <FormMessage />
    </FormItem>
  );
};

export default PeripheralTags;
