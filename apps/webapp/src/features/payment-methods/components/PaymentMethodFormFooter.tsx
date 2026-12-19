import { Button } from '@repo/ui/components';

type Props = {
  label: string;
  onClose: () => void;
  busy: boolean;
  disabled?: boolean;
};

export function PaymentMethodFormFooter({
  label,
  onClose,
  busy,
  disabled,
}: Props) {
  return (
    <div className="flex shrink-0 justify-end gap-3 border-t border-gray-100 px-6 py-4">
      <Button
        type="button"
        variant="outline"
        disabled={busy}
        onClick={onClose}
        className="cursor-pointer border-gray-200 px-5"
      >
        Cancel
      </Button>
      <Button
        type="submit"
        isLoading={busy}
        disabled={busy || disabled}
        className="cursor-pointer px-6"
      >
        {label}
      </Button>
    </div>
  );
}
