import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
  Textarea,
} from '@repo/ui/components';
import type React from 'react';

type Props = {
  value: string;
  onChange: (value: string) => void;
  onBlur?: React.FocusEventHandler<HTMLTextAreaElement>;
  name?: string;
  description?: boolean;
};

export const AccountNote: React.FC<Props> = ({
  value,
  onChange,
  onBlur,
  name,
  description,
}) => {
  return (
    <FormItem className="space-y-0">
      <div className="mb-2 flex items-center justify-between">
        <FormLabel className="text-sm font-medium">
          {description ? (
            'Description'
          ) : (
            <>
              Add note{' '}
              <span className="font-normal text-slate-400">(Optional)</span>
            </>
          )}
        </FormLabel>
        <span className="text-xs text-slate-400">{value.length}/200</span>
      </div>
      <FormControl>
        <Textarea
          name={name}
          className="min-h-24 border-gray-200 shadow-none"
          maxLength={200}
          placeholder={description ? 'Description info' : 'Type a message'}
          value={value}
          onBlur={onBlur}
          onChange={(e) => onChange(e.target.value)}
        />
      </FormControl>
      <FormMessage className="mt-1.5" />
    </FormItem>
  );
};

export default AccountNote;
