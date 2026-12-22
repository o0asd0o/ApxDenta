import { Checkbox, Label } from '@repo/ui/components';
import React from 'react';

import DisclosureSection from './DisclosureSection';

export const TEMP_ITEMS: { name: string; description: string }[] = [
  'teeth-whitening',
  'veneers',
  'implants',
  'crowns-bridges',
  'dental-bonding',
  'inlays-onlays',
  'dental-filling',
  'gum-recontouring',
  'smile-design',
  'teeth-contouring',
]
  .slice(0, 15)
  .map((type) => ({
    name: type,
    description: type
      .replace(/-/g, ' ')
      .replace(
        /\w\S*/g,
        (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase(),
      ),
  }));

type Props = {
  name: string;
  label: string;
  items: { name: string; description: string }[];
  selections: string[];
  onSelect: (name: string, selected: boolean) => void;
};

export const CollapsibeSelection: React.FC<Props> = ({
  name,
  label,
  items,
  selections,
  onSelect,
}) => {
  return (
    <DisclosureSection
      title={label}
      preview={selections.length ? `${selections.length} selected` : undefined}
    >
      <div className="mt-1 divide-y rounded-lg border">
        {items.map((item) => {
          return (
            <Label
              key={`${name}-${item.name}`}
              htmlFor={`${name}-${item.name}`}
              className="flex cursor-pointer items-center gap-2 px-3 py-4 font-medium wrap-anywhere"
            >
              <Checkbox
                id={`${name}-${item.name}`}
                checked={selections.includes(item.name)}
                onCheckedChange={(selected) =>
                  onSelect(item.name, selected as boolean)
                }
                className="size-5 shrink-0"
              />
              {item.description}
            </Label>
          );
        })}
      </div>
    </DisclosureSection>
  );
};

export default CollapsibeSelection;
