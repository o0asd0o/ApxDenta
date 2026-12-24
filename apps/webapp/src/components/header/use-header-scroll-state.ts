import { useEffect, useRef, useState } from 'react';

export type HeaderScrollState = 'top' | 'compact' | 'hidden';

export type HeaderScrollSnapshot = {
  mode: HeaderScrollState;
  lastScrollY: number;
  accumulatedDelta: number;
};

export type HeaderScrollThresholds = {
  topThreshold: number;
  hideThreshold: number;
  hideDeltaThreshold: number;
  showDeltaThreshold: number;
};

export type HeaderScrollTransitionInput = {
  snapshot: HeaderScrollSnapshot;
  rawScrollY: number;
  maxScrollY: number;
  isLockedVisible: boolean;
  thresholds?: HeaderScrollThresholds;
};

export type UseHeaderScrollStateOptions = {
  pathname: string;
  isLockedVisible: boolean;
  thresholds?: HeaderScrollThresholds;
};

export const DEFAULT_HEADER_SCROLL_THRESHOLDS: HeaderScrollThresholds = {
  topThreshold: 8,
  hideThreshold: 72,
  hideDeltaThreshold: 10,
  showDeltaThreshold: 8,
};

const getWindowScrollMetrics = () => {
  if (typeof window === 'undefined') {
    return { rawScrollY: 0, maxScrollY: 0 };
  }

  const maxScrollY = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight,
  );

  return { rawScrollY: window.scrollY, maxScrollY };
};

export const createInitialHeaderScrollSnapshot = (
  rawScrollY: number,
  thresholds: HeaderScrollThresholds = DEFAULT_HEADER_SCROLL_THRESHOLDS,
): HeaderScrollSnapshot => {
  const clampedY = Math.max(0, rawScrollY);

  return {
    mode: clampedY <= thresholds.topThreshold ? 'top' : 'compact',
    lastScrollY: clampedY,
    accumulatedDelta: 0,
  };
};

export const resolveHeaderScrollTransition = (
  input: HeaderScrollTransitionInput,
): HeaderScrollSnapshot => {
  const {
    snapshot,
    rawScrollY,
    maxScrollY,
    isLockedVisible,
    thresholds = DEFAULT_HEADER_SCROLL_THRESHOLDS,
  } = input;

  const clampedMax = Math.max(0, maxScrollY);
  const currentY = Math.min(Math.max(0, rawScrollY), clampedMax);

  if (currentY <= thresholds.topThreshold) {
    return {
      mode: 'top',
      lastScrollY: currentY,
      accumulatedDelta: 0,
    };
  }

  if (isLockedVisible) {
    return {
      mode: snapshot.mode === 'hidden' ? 'compact' : snapshot.mode,
      lastScrollY: currentY,
      accumulatedDelta: 0,
    };
  }

  const delta = currentY - snapshot.lastScrollY;

  if (delta === 0) {
    return snapshot;
  }

  const sameDirection =
    (snapshot.accumulatedDelta > 0 && delta > 0) ||
    (snapshot.accumulatedDelta < 0 && delta < 0);

  const accumulatedDelta = sameDirection
    ? snapshot.accumulatedDelta + delta
    : delta;

  if (
    accumulatedDelta >= thresholds.hideDeltaThreshold &&
    currentY > thresholds.hideThreshold
  ) {
    return {
      mode: 'hidden',
      lastScrollY: currentY,
      accumulatedDelta: 0,
    };
  }

  if (
    accumulatedDelta <= -thresholds.showDeltaThreshold &&
    (snapshot.mode === 'hidden' || currentY > thresholds.hideThreshold)
  ) {
    return {
      mode: 'compact',
      lastScrollY: currentY,
      accumulatedDelta: 0,
    };
  }

  return {
    mode: snapshot.mode,
    lastScrollY: currentY,
    accumulatedDelta,
  };
};

export const useHeaderScrollState = (
  options: UseHeaderScrollStateOptions,
): HeaderScrollState => {
  const {
    pathname,
    isLockedVisible,
    thresholds = DEFAULT_HEADER_SCROLL_THRESHOLDS,
  } = options;

  const [mode, setMode] = useState<HeaderScrollState>(() => {
    const { rawScrollY } = getWindowScrollMetrics();

    return createInitialHeaderScrollSnapshot(rawScrollY, thresholds).mode;
  });

  const snapshotRef = useRef<HeaderScrollSnapshot>(
    createInitialHeaderScrollSnapshot(
      getWindowScrollMetrics().rawScrollY,
      thresholds,
    ),
  );

  const lockedRef = useRef(isLockedVisible);
  lockedRef.current = isLockedVisible;

  useEffect(() => {
    const { rawScrollY } = getWindowScrollMetrics();

    const nextSnapshot = createInitialHeaderScrollSnapshot(
      rawScrollY,
      thresholds,
    );

    snapshotRef.current = nextSnapshot;
    setMode(nextSnapshot.mode);
  }, [pathname, thresholds]);

  useEffect(() => {
    if (!isLockedVisible || snapshotRef.current.mode !== 'hidden') {
      return;
    }

    const { rawScrollY } = getWindowScrollMetrics();
    const clampedY = Math.max(0, rawScrollY);

    const revealedMode: HeaderScrollState =
      clampedY <= thresholds.topThreshold ? 'top' : 'compact';

    snapshotRef.current = {
      mode: revealedMode,
      lastScrollY: clampedY,
      accumulatedDelta: 0,
    };
    setMode(revealedMode);
  }, [isLockedVisible, thresholds]);

  useEffect(() => {
    let scheduled = false;
    let frameId: number | null = null;

    const syncScroll = () => {
      scheduled = false;
      frameId = null;

      const { rawScrollY, maxScrollY } = getWindowScrollMetrics();

      const nextSnapshot = resolveHeaderScrollTransition({
        snapshot: snapshotRef.current,
        rawScrollY,
        maxScrollY,
        isLockedVisible: lockedRef.current,
        thresholds,
      });

      snapshotRef.current = nextSnapshot;
      setMode((prevMode) =>
        prevMode === nextSnapshot.mode ? prevMode : nextSnapshot.mode,
      );
    };

    const handleScroll = () => {
      if (scheduled) {
        return;
      }

      scheduled = true;
      frameId = window.requestAnimationFrame(syncScroll);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);

      if (scheduled && frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [thresholds]);

  useEffect(() => {
    document.documentElement.dataset.headerState = mode;

    return () => {
      delete document.documentElement.dataset.headerState;
    };
  }, [mode]);

  return mode;
};
