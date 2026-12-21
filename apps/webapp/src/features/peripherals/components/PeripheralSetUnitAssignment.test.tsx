import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, expect, it, vi } from 'vitest';

import type { SetUnit } from '../__set-types';
import { PeripheralSetUnitAssignment } from './PeripheralSetUnitAssignment';

afterEach(cleanup);

const saved: SetUnit = {
  id: '1',
  identifier: 'Drill-1',
  peripheralName: 'Drill',
  peripheralSku: 'DR',
  peripheralCategory: 'SUPPORT_EQUIPMENT',
  imageUrl: null,
};

it('marks only unsaved additions, even when a saved unit is removed or restored', () => {
  const added = { ...saved, id: '2', identifier: 'Drill-2' };

  const props = {
    original: [saved],
    disabled: false,
    onAssign: vi.fn(),
    onChange: vi.fn(),
  };

  const { rerender } = render(
    <PeripheralSetUnitAssignment {...props} units={[added]} />,
  );

  expect(screen.getByText('1 added · Unsaved')).toBeTruthy();
  expect(screen.getByText('Added').closest('li')?.textContent).toContain(
    'Drill-2',
  );

  rerender(<PeripheralSetUnitAssignment {...props} units={[added, saved]} />);
  expect(screen.getAllByText('Added')).toHaveLength(1);

  rerender(<PeripheralSetUnitAssignment {...props} units={[saved]} />);
  expect(screen.queryByText(/Unsaved|Added/)).toBeNull();

  rerender(
    <PeripheralSetUnitAssignment
      {...props}
      original={[added]}
      units={[added]}
    />,
  );
  expect(screen.queryByText(/Unsaved|Added/)).toBeNull();
});

it('keeps a saved unit in place through Unassign and Undo with a pending addition', () => {
  const middle = { ...saved, id: '2', identifier: 'Drill-2' };
  const last = { ...saved, id: '3', identifier: 'Drill-3' };
  const added = { ...saved, id: '4', identifier: 'Drill-4' };
  const original = [saved, middle, last];

  function Editor() {
    const [units, setUnits] = useState([...original, added]);

    return (
      <PeripheralSetUnitAssignment
        original={original}
        units={units}
        onChange={setUnits}
        onAssign={vi.fn()}
        disabled={false}
      />
    );
  }

  render(<Editor />);

  const order = () =>
    screen.getAllByText(/^Drill-./).map((row) => row.textContent);

  const initial = order();
  fireEvent.click(screen.getByRole('button', { name: 'Unassign Drill-2' }));
  expect(order()).toEqual(initial);
  expect(screen.getByText(/^Drill-2/).closest('.line-through')).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'Restore Drill-2' }));
  expect(order()).toEqual(initial);
  expect(screen.getByText(/^Drill-2/).closest('.line-through')).toBeNull();
});
