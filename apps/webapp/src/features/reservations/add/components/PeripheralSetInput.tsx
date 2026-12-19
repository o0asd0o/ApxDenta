import { Combobox } from '@/components/Combobox';
import { Lock } from 'lucide-react';
import React from 'react';
import type { PeripheralSetOption } from '../../components/__types';

type Props = {
  value?: string;
  onChange?: (value: string) => void;
  peripheralSets: PeripheralSetOption[];
  placeholder?: string;
};

const PeripheralSetInput: React.FC<Props> = ({
  value,
  onChange,
  peripheralSets,
  placeholder = 'Select Peripheral Set',
}) => {
  return (
    <Combobox
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      searchPlaceholder="Search peripheral set..."
      emptyText={
        peripheralSets.length === 0
          ? 'No peripheral set available for this time slot.'
          : 'No peripheral set found.'
      }
      items={peripheralSets.map((set) => ({
        label: (
          <div className="inline-flex w-full items-center justify-between gap-3">
            <span className="truncate">{set.name}</span>
            <span
              className={`text-xs ${
                set.isAvailable ? 'text-green-600' : 'text-gray-400'
              }`}
            >
              {!set.isAvailable && (
                <Lock className="mr-1 inline size-3 align-middle" />
              )}
              {set.isAvailable ? 'Available' : 'Occupied'}
            </span>
          </div>
        ),
        labelRaw: set.name,
        value: set.id,
      }))}
    />
  );
};

export default PeripheralSetInput;
