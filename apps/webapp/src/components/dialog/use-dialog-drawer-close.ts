import { useCallback, useEffect, useRef } from 'react';

const CLOSE_ANIMATION_FALLBACK_MS = 220;

type Options = {
  open?: boolean;
  onCloseComplete?: () => void;
};

export function useDialogDrawerClose({ open, onCloseComplete }: Options) {
  const wasOpenRef = useRef(Boolean(open));
  const closeCompleteCalledRef = useRef(false);
  const onCloseCompleteRef = useRef(onCloseComplete);
  onCloseCompleteRef.current = onCloseComplete;
  const hasCloseComplete = Boolean(onCloseComplete);

  const fireCloseComplete = useCallback(() => {
    if (closeCompleteCalledRef.current) return;
    closeCompleteCalledRef.current = true;
    onCloseCompleteRef.current?.();
  }, []);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      closeCompleteCalledRef.current = false;

      return;
    }

    if (!wasOpenRef.current || !hasCloseComplete) return;

    const prefersReducedMotion =
      globalThis.window?.matchMedia?.('(prefers-reduced-motion: reduce)')
        ?.matches ?? false;

    if (prefersReducedMotion) {
      fireCloseComplete();

      return;
    }

    const timer = window.setTimeout(
      fireCloseComplete,
      CLOSE_ANIMATION_FALLBACK_MS,
    );

    return () => window.clearTimeout(timer);
  }, [open, hasCloseComplete, fireCloseComplete]);

  return { wasOpenRef, fireCloseComplete };
}
