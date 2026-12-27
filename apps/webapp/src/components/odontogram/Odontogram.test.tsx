import {
  ApxDentaIcon,
  ApxDentaLogo,
  Odontogram,
  OdontogramChart,
  getTooth,
} from '@repo/ui/components';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import WebappApxDentaIcon from '@/components/ApxDentaIcon';
import WebappApxDentaLogo from '@/components/ApxDentaLogo';
import WebappOdontogramChart from '@/components/odontogram/OdontogramChart';
import { getTooth as webappGetTooth } from '@/components/odontogram/teeth';
import WebappOdontogram from '@/features/patients/view/sub-pages/Odontogram';

afterEach(() => {
  cleanup();
});

describe('shared brand and odontogram exports', () => {
  it('re-exports the single @repo/ui implementations from webapp shims', () => {
    expect(WebappApxDentaIcon).toBe(ApxDentaIcon);
    expect(WebappApxDentaLogo).toBe(ApxDentaLogo);
    expect(WebappOdontogramChart).toBe(OdontogramChart);
    expect(WebappOdontogram).toBe(Odontogram);
    expect(webappGetTooth).toBe(getTooth);
  });

  it('renders ApxDentaLogo with icon and optional wordmark', () => {
    const { rerender } = render(<ApxDentaLogo />);
    expect(screen.getByRole('img', { name: 'ApxDenta' })).toBeTruthy();
    expect(screen.getByText('Apx')).toBeTruthy();

    rerender(<ApxDentaLogo showText={false} variant="inverted" />);
    expect(screen.queryByText('Apx')).toBeNull();
  });

  it('renders Odontogram legend, tooth selection, keyboard navigation, and mobile selector', () => {
    const onSelect = vi.fn();
    render(
      <Odontogram
        selected={11}
        recorded={new Set([11, 22])}
        onSelect={onSelect}
      />,
    );

    expect(screen.getByText('Odontogram')).toBeTruthy();
    expect(screen.getByText('Selected')).toBeTruthy();
    expect(screen.getByText('Has records')).toBeTruthy();

    const tooth11 = screen.getByRole('button', {
      name: /Tooth 11, Maxillary Right Central Incisor, recorded/,
    });

    expect(tooth11.getAttribute('aria-pressed')).toBe('true');

    fireEvent.keyDown(tooth11, { key: 'ArrowRight' });
    expect(onSelect).toHaveBeenCalledWith(21);

    const mobileSelect = screen.getByLabelText('Select tooth');
    expect(mobileSelect.className).toContain('lg:hidden');
    fireEvent.change(mobileSelect, { target: { value: '22' } });
    expect(onSelect).toHaveBeenCalledWith(22);
  });
});
