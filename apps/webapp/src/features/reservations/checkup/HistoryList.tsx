import { Button, Checkbox, Input } from '@repo/ui/components';
import { Plus } from 'lucide-react';
import React, { useId } from 'react';

type Props = {
  title: string;
  options: string[];
  selected: string[];
  other: string;
  onOtherChange: (value: string) => void;
  onChange: (values: string[]) => void;
};

const HistoryList: React.FC<Props> = ({
  title,
  options,
  selected,
  other,
  onOtherChange,
  onChange,
}) => {
  const id = useId();

  const add = () => {
    const value = other.trim();

    if (!value) return;

    const existing = options.find(
      (o) => o.toLowerCase() === value.toLowerCase(),
    );

    if (!selected.some((o) => o.toLowerCase() === value.toLowerCase()))
      onChange([...selected, existing ?? value]);
    else onOtherChange('');
  };

  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 font-semibold">{title}</legend>
      <div className="rounded-lg border divide-y px-3">
        {[...new Set([...options, ...selected])].map((option) => (
          <label
            key={option}
            htmlFor={id + encodeURIComponent(option)}
            className="flex cursor-pointer gap-3 py-2.5 items-center"
          >
            <Checkbox
              id={id + encodeURIComponent(option)}
              checked={selected.includes(option)}
              onCheckedChange={(checked) =>
                onChange(
                  checked
                    ? [...selected, option]
                    : selected.filter((v) => v !== option),
                )
              }
            />
            <span className="break-all">{option}</span>
          </label>
        ))}
        <div className="flex items-center gap-2 py-2">
          <Input
            placeholder="Other (specify)"
            aria-label={`Other ${title.toLowerCase()}`}
            value={other}
            maxLength={150}
            onChange={(e) => onOtherChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') add();
            }}
            onBlur={add}
          />
          <Button
            variant="secondary"
            type="button"
            aria-label={`Add to ${title}`}
            onClick={add}
          >
            <Plus size={16} />
          </Button>
        </div>
      </div>
    </fieldset>
  );
};

export { HistoryList };

export default HistoryList;
