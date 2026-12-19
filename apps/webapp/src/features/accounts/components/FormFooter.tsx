import { Button, SheetFooter } from '@repo/ui/components';

export function FormFooter({
  busy,
  onClose,
  disabled,
  label,
}: { busy: boolean; onClose: () => void; disabled: boolean; label: string }) {
  return (
    <SheetFooter className="shrink-0 border-t border-gray-100 px-6 py-3 shadow-[0_-4px_14px_#19263b05]">
      <Button
        type="button"
        variant="outline"
        className="flex-1 border-gray-200 text-primary-500"
        onClick={onClose}
        disabled={busy}
      >
        Cancel
      </Button>
      <Button
        type="submit"
        className="flex-1 disabled:bg-[#acb2c0]"
        isLoading={busy}
        disabled={disabled}
      >
        {label}
      </Button>
    </SheetFooter>
  );
}
