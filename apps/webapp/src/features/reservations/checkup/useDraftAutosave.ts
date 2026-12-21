import { useEffect, useRef, useState } from 'react';

export function useDraftAutosave(save: () => void) {
  const [editingText, setEditingText] = useState(false);
  const pending = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => pending.current?.(), []);

  const persist = () => {
    pending.current = undefined;
    setEditingText(false);
    save();
  };

  const schedule = (timing?: 'blur') => {
    if (timing !== 'blur') return persist();
    pending.current = save;
    setEditingText(true);
  };

  const flush = () => {
    if (pending.current) persist();
  };

  return { editingText, schedule, persist, flush };
}
