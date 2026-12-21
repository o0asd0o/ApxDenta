import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  V2,
} from '@repo/ui/components';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { Combobox } from '@/components/Combobox';
import { DialogDrawer } from '@/components/dialog/DialogDrawer';

beforeAll(() => {
  if (!globalThis.ResizeObserver) {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }

  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {};
  }
});

afterEach(cleanup);

function getZIndexClass(element: Element | null): number {
  if (!element) return -1;

  const match = element.className
    .toString()
    .match(/(?:^|\s)z-(?:\[(\d+)\]|(\d+))(?=\s|$)/);

  return match ? Number(match[1] ?? match[2]) : 0;
}

describe('Dialog and Sheet dropdown stacking order', () => {
  it('stacks Combobox popover above DialogDrawer sheet content', () => {
    render(
      <DialogDrawer open setOpen={vi.fn()} title="Add waitlist">
        <Combobox
          placeholder="Select Treatment"
          items={[{ value: 't1', label: 'Cosmetic Contouring' }]}
        />
      </DialogDrawer>,
    );

    const sheet = document.querySelector('[data-slot="sheet-content"]');
    fireEvent.click(screen.getByRole('button', { name: /select treatment/i }));
    const popover = document.querySelector('[data-slot="popover-content"]');

    expect(sheet).toBeTruthy();
    expect(popover).toBeTruthy();
    expect(getZIndexClass(sheet)).toBe(51);
    expect(getZIndexClass(popover)).toBeGreaterThan(getZIndexClass(sheet));
    expect(popover?.className).toContain('pointer-events-auto');
  });

  it('keeps DatePicker and Tooltip portaled overlays at z-[52] above sheets and dialogs', () => {
    const uiDir = resolve(process.cwd(), '../../packages/ui/src/components');

    const datePickerSource = readFileSync(
      resolve(uiDir, 'date-picker.tsx'),
      'utf8',
    );

    const tooltipSource = readFileSync(
      resolve(uiDir, 'tooltip-content.tsx'),
      'utf8',
    );

    expect(datePickerSource).toContain('pointer-events-auto relative z-[52]');
    expect(tooltipSource).toContain('z-[52]');
  });

  it('stacks Select, Popover, DropdownMenu, and V2 DropdownMenu above Dialog and Sheet content', () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Form dialog</DialogTitle>
          <DialogDescription>Stacking order test</DialogDescription>
          <Select open defaultValue="a">
            <SelectTrigger aria-label="Status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="a">Active</SelectItem>
            </SelectContent>
          </Select>
          <Popover open>
            <PopoverTrigger>Open popover</PopoverTrigger>
            <PopoverContent>Popover body</PopoverContent>
          </Popover>
          <DropdownMenu open>
            <DropdownMenuTrigger>Open menu</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Action</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <V2.DropdownMenu open>
            <V2.DropdownMenuTrigger>Open v2 menu</V2.DropdownMenuTrigger>
            <V2.DropdownMenuContent>
              <V2.DropdownMenuItem>Action V2</V2.DropdownMenuItem>
            </V2.DropdownMenuContent>
          </V2.DropdownMenu>
        </DialogContent>
      </Dialog>,
    );

    const dialog = document.querySelector('[data-slot="dialog-content"]');
    const select = document.querySelector('[role="listbox"]');
    const popovers = document.querySelectorAll('[data-slot="popover-content"]');
    const menu = document.querySelector('[data-slot="dropdown-menu-content"]');

    const v2Menu = Array.from(document.querySelectorAll('[role="menu"]')).find(
      (el) => el !== menu,
    );

    const dialogZ = getZIndexClass(dialog);
    expect(dialogZ).toBe(51);
    expect(getZIndexClass(select)).toBeGreaterThan(dialogZ);
    expect(popovers.length).toBeGreaterThan(0);

    for (const pop of popovers) {
      expect(getZIndexClass(pop)).toBeGreaterThan(dialogZ);
      expect(pop.className).toContain('pointer-events-auto');
    }

    expect(getZIndexClass(menu)).toBeGreaterThan(dialogZ);
    expect(menu?.className).toContain('pointer-events-auto');
    expect(getZIndexClass(v2Menu ?? null)).toBeGreaterThan(dialogZ);
    expect(v2Menu?.className).toContain('pointer-events-auto');
  });
});
