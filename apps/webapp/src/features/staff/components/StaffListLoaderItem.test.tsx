import type { StaffType } from '@repo/domain/db';
import { SidebarProvider } from '@repo/ui/components/sidebar';
import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DataTable } from '@/components/data-table/DataTable';

import { getStaffColumns } from '../__columns';
import StaffListLoaderItem from './StaffListLoaderItem';

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('StaffListLoaderItem', () => {
  it('renders loading rows inside DataTable without React key prop errors', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const doctorType: StaffType = 'DOCTOR';
    const staffType: StaffType = 'STAFF';

    const { container, rerender } = render(
      <SidebarProvider>
        <DataTable
          data={[]}
          loading
          columns={getStaffColumns(doctorType)}
          LoaderRow={StaffListLoaderItem}
          loaderCount={2}
          loaderMeta={{ type: doctorType }}
        />
      </SidebarProvider>,
    );

    const doctorRows = container.querySelectorAll('tbody tr');
    expect(doctorRows).toHaveLength(2);
    expect(doctorRows[0]?.querySelectorAll('td')).toHaveLength(7);

    rerender(
      <SidebarProvider>
        <DataTable
          data={[]}
          loading
          columns={getStaffColumns(staffType)}
          LoaderRow={StaffListLoaderItem}
          loaderCount={2}
          loaderMeta={{ type: staffType }}
        />
      </SidebarProvider>,
    );

    const staffRows = container.querySelectorAll('tbody tr');
    expect(staffRows).toHaveLength(2);
    expect(staffRows[0]?.querySelectorAll('td')).toHaveLength(6);
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
