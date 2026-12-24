import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';

import { StackDialogDrawer } from './StackDialogDrawer';
import StackProvider, { useCurrentIndexAction } from './StackProvider';

const useDesktopViewport = () => {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: 1024,
  });
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: (query: string): MediaQueryList => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
};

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
  useDesktopViewport();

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

it('constrains the scrollable drawer body to a single minmax(0,1fr) grid track', () => {
  useDesktopViewport();

  render(
    <StackProvider stackCount={1}>
      <StackDialogDrawer
        open
        stacks={[
          {
            id: 'treatment-form-1',
            title: 'Add Treatment',
            component: <div>Long component content</div>,
          },
        ]}
      />
    </StackProvider>,
  );

  const body = screen.getByText('Long component content').parentElement;
  expect(body?.className).toContain('grid-cols-1');
});
