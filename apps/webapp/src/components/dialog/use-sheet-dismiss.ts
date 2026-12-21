import { useCallback, useState } from 'react';

export function useSheetDismiss(onClose: () => void | Promise<void>) {
  const [open, setOpen] = useState(true);
  const dismiss = useCallback(() => setOpen(false), []);

  return {
    open,
    dismiss,
    drawerProps: {
      open,
      setOpen,
      onCloseComplete: () => {
        void onClose();
      },
    },
  };
}
