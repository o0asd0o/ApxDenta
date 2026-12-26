import { TooltipProvider } from '@repo/ui/components';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { DialogDrawer } from './DialogDrawer';
import { SheetFormActions } from './SheetFormActions';
import { SheetFormLayout } from './SheetFormLayout';
import { useSheetDismiss } from './use-sheet-dismiss';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function DismissibleSheet({ onClose }: { onClose: () => void }) {
  const { dismiss, drawerProps } = useSheetDismiss(onClose);

  return (
    <DialogDrawer
      {...drawerProps}
      title="Dismissible sheet"
      footer={<SheetFormActions submitLabel="Save" onCancel={dismiss} />}
    >
      <p>Body</p>
    </DialogDrawer>
  );
}

describe('SheetFormLayout & DialogDrawer', () => {
  it('keeps disabled actions focusable for the tooltip without nesting buttons or opening a sheet', () => {
    const setOpen = vi.fn();

    const { container } = render(
      <TooltipProvider>
        <DialogDrawer
          title="Register patient"
          actionText="Add Patient"
          disabledTooltip="Select an organization"
          setOpen={setOpen}
        >
          <p>Details</p>
        </DialogDrawer>
      </TooltipProvider>,
    );

    const trigger = screen.getByRole('button', { name: 'Add Patient' });
    expect(container.querySelector('button button')).toBeNull();
    expect(trigger.getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(trigger);
    expect(setOpen).not.toHaveBeenCalled();
  });

  it('renders standalone form layout with right-aligned ghost cancel and primary submit buttons', () => {
    const onSubmit = vi.fn((event) => event.preventDefault());
    const onCancel = vi.fn();

    render(
      <SheetFormLayout
        onSubmit={onSubmit}
        onCancel={onCancel}
        submitLabel="Save item"
      >
        <input aria-label="Item name" defaultValue="Composite" />
      </SheetFormLayout>,
    );

    const cancel = screen.getByRole('button', {
      name: 'Cancel',
    }) as HTMLButtonElement;

    const submit = screen.getByRole('button', {
      name: 'Save item',
    }) as HTMLButtonElement;

    fireEvent.click(cancel);
    expect(onCancel).toHaveBeenCalledTimes(1);

    fireEvent.click(submit);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('disables fields and buttons when busy', () => {
    render(
      <SheetFormLayout
        busy
        onSubmit={(event) => event.preventDefault()}
        onCancel={vi.fn()}
        submitLabel="Save"
      >
        <input aria-label="Field" />
      </SheetFormLayout>,
    );

    const input = screen.getByLabelText('Field') as HTMLInputElement;

    const cancel = screen.getByRole('button', {
      name: 'Cancel',
    }) as HTMLButtonElement;

    const submit = screen.getByRole('button', {
      name: /Save/,
    }) as HTMLButtonElement;

    expect(input.closest('fieldset')?.disabled).toBe(true);
    expect(cancel.disabled).toBe(true);
    expect(submit.disabled).toBe(true);
  });

  it('prevents dismissing DialogDrawer when busy and supports headerAction', () => {
    const setOpen = vi.fn();
    render(
      <DialogDrawer
        open
        busy
        setOpen={setOpen}
        title="Edit record"
        headerAction={<button type="button">Edit action</button>}
        footer={<SheetFormActions submitLabel="Save" busy />}
      >
        <p>Sheet content</p>
      </DialogDrawer>,
    );

    expect(screen.getByText('Edit record')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Edit action' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(setOpen).not.toHaveBeenCalled();
  });

  it('defers onClose via useSheetDismiss until the exit animation completes', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();

    render(<DismissibleSheet onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(onClose).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(120);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
