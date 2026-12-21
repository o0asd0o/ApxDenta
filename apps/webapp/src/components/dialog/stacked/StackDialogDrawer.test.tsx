import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { StackDialogDrawer } from './StackDialogDrawer';
import StackProvider, { useCurrentIndexAction } from './StackProvider';

vi.mock('@repo/ui/hooks/use-mobile', () => ({ useIsMobile: () => false }));

afterEach(cleanup);

function OpenCheckup() {
  const increment = useCurrentIndexAction('increment');
  return (
    <button type="button" onClick={() => increment()}>
      Open checkup
    </button>
  );
}

it('allows scrolling in the active nested drawer while locking the parent', () => {
  render(
    <StackProvider stackCount={2}>
      <StackDialogDrawer
        open
        dismissTopOnly
        stacks={[
          {
            id: 'reservation',
            title: 'Reservation',
            component: <OpenCheckup />,
          },
          {
            id: 'checkup',
            title: 'Checkup',
            rawBody: true,
            component: <fieldset style={{ overflowY: 'auto' }}>Step</fieldset>,
          },
        ]}
      />
    </StackProvider>,
  );

  // jsdom has no layout. Give both drawers room to scroll.
  const dimensions = {
    clientHeight: { value: 200 },
    scrollHeight: { value: 800 },
  };
  const trigger = screen.getByText('Open checkup');
  Object.defineProperties(trigger.parentElement, dimensions);
  expect(fireEvent.wheel(trigger, { deltaY: 100 })).toBe(true);
  fireEvent.click(trigger);
  const body = screen.getByText('Step');
  Object.defineProperties(body, dimensions);
  expect(fireEvent.wheel(body, { deltaY: 100 })).toBe(true);
  expect(fireEvent.wheel(trigger, { deltaY: 100 })).toBe(false);
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(fireEvent.wheel(trigger, { deltaY: 100 })).toBe(true);
});
