import { describe, expect, it } from 'vitest';

import {
  isPeripheralArchiveMode,
  isPeripheralMultiArchiveMode,
  isPeripheralUpdateMode,
  isPeripheralViewMode,
} from './modes';

describe('peripheral action modes', () => {
  it('keeps view mode isolated from archive and update modes', () => {
    expect(isPeripheralViewMode('view-product')).toBe(true);
    expect(isPeripheralArchiveMode('view-product')).toBe(false);
    expect(isPeripheralMultiArchiveMode('view-product')).toBe(false);
    expect(isPeripheralUpdateMode('view-product')).toBe(false);
  });

  it('keeps archive unit mode isolated from update and view modes', () => {
    expect(isPeripheralArchiveMode('archive-unit')).toBe(true);
    expect(isPeripheralUpdateMode('archive-unit')).toBe(false);
    expect(isPeripheralViewMode('archive-unit')).toBe(false);
  });

  it('keeps multi-archive set mode out of single-archive selectors', () => {
    expect(isPeripheralMultiArchiveMode('multi-archive-set')).toBe(true);
    expect(isPeripheralArchiveMode('multi-archive-set')).toBe(false);
    expect(isPeripheralViewMode('multi-archive-set')).toBe(false);
  });
});
