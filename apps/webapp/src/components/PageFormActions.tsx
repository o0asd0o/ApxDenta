import { Button, type ButtonProps } from '@repo/ui/components';
import type React from 'react';
import { useLayoutEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

type Props = {
  className: string;
  cancel: Pick<ButtonProps, 'asChild' | 'children' | 'disabled' | 'onClick'>;
  submit: Pick<
    ButtonProps,
    'children' | 'className' | 'disabled' | 'isLoading' | 'loadingText'
  >;
};

export const PageFormActions: React.FC<Props> = ({
  className,
  cancel,
  submit,
}) => {
  const [floating, setFloating] = useState(false);
  const anchor = useRef<HTMLDivElement>(null);
  const actions = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const slot = anchor.current;
    const row = actions.current;
    const layout = slot?.parentElement;

    if (!slot || !row || !layout) return;

    let wasFloating: boolean | undefined;

    const updateFloating = () => {
      const isFloating =
        Math.abs(
          row.getBoundingClientRect().top - slot.getBoundingClientRect().top,
        ) > 0.5;

      if (isFloating === wasFloating) return;
      wasFloating = isFloating;
      setFloating(isFloating);
    };

    const resizeObserver = new ResizeObserver(updateFloating);
    resizeObserver.observe(layout);
    window.addEventListener('resize', updateFloating);
    window.addEventListener('scroll', updateFloating, { passive: true });
    updateFloating();

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateFloating);
      window.removeEventListener('scroll', updateFloating);
    };
  }, []);

  return (
    <>
      <div
        ref={anchor}
        aria-hidden="true"
        className={cn(className, 'pointer-events-none h-11 self-center')}
      />
      <div
        ref={actions}
        className={cn(
          className,
          'sticky bottom-[calc(1rem+env(safe-area-inset-bottom))] z-20 flex items-center gap-3 self-center justify-self-end md:top-[calc(var(--app-header-visible-height,0px)+1rem)] md:bottom-auto md:transition-[top] md:duration-200 motion-reduce:transition-none',
        )}
      >
        <Button
          {...cancel}
          type={cancel.asChild ? undefined : 'button'}
          variant="ghost"
          className={cn('min-h-11 px-4', floating && 'bg-background shadow-md')}
        >
          {cancel.children ?? 'Cancel'}
        </Button>
        <Button
          {...submit}
          type="submit"
          className={cn(
            'min-h-11 min-w-24',
            submit.className,
            floating && 'shadow-md',
          )}
        >
          {submit.children ?? 'Save'}
        </Button>
      </div>
    </>
  );
};

export default PageFormActions;
