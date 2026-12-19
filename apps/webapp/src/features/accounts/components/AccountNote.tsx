import { Label, Textarea } from '@repo/ui/components';

type Props = {
  value: string;
  onChange: (value: string) => void;
  description?: boolean;
};
export function AccountNote({ value, onChange, description }: Props) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <Label htmlFor="account-note" className="font-medium">
          {description ? (
            'Description'
          ) : (
            <>
              Add note{' '}
              <span className="font-normal text-slate-400">(Optional)</span>
            </>
          )}
        </Label>
        <span className="text-xs text-slate-400">{value.length}/200</span>
      </div>
      <Textarea
        id="account-note"
        className="min-h-24 border-gray-200 shadow-none"
        maxLength={200}
        placeholder={description ? 'Description info' : 'Type a message'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
