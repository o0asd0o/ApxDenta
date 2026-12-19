import { useCallback, useState } from 'react';

/**
 * Keeps a conditionally-mounted sheet in the DOM while its exit animation
 * runs, then invokes `onClose` via `DialogDrawer`'s `onCloseComplete`.
 */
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
