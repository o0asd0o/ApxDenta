import { describe, expect, it } from 'vitest';

import {
  buildReservationLinkSearch,
  dashboardDatePresets,
  formatCompactAxisCurrency,
  formatDashboardCurrency,
  formatDayOffRange,
  formatDeltaPercent,
  formatExpiryBadgeText,
  formatLocalIsoDate,
  formatRangeLabel,
  getDefaultDashboardRange,
  getFirstName,
  getPendingDocMeta,
  getQueueProgressBadge,
  isSameDashboardRange,
  toStripeCount,
} from './__helpers';

describe('Dashboard helpers', () => {
  const reference = new Date(2026, 11, 23, 14, 30);
  const today = new Date(2026, 11, 23);

  it('builds inclusive local date presets including multi-month ranges', () => {
    const presets = dashboardDatePresets(reference);

    expect(presets).toContainEqual({
      label: 'Today',
      dateRange: { from: today, to: today },
    });
    expect(presets).toContainEqual({
      label: 'Last 7 days',
      dateRange: { from: new Date(2026, 11, 17), to: today },
    });
    expect(presets).toContainEqual({
      label: 'Last 6 months',
      dateRange: { from: new Date(2026, 6, 1), to: today },
    });
    expect(presets).toContainEqual({
      label: 'Last 12 months',
      dateRange: { from: new Date(2026, 0, 1), to: today },
    });
    expect(presets).toHaveLength(8);
  });

  it('defaults to the Last 30 days preset range', () => {
    const defaultRange = getDefaultDashboardRange(reference);

    expect(defaultRange).toEqual({
      from: new Date(2026, 10, 24),
      to: today,
    });
    expect(isSameDashboardRange(defaultRange, defaultRange)).toBe(true);
    expect(
      isSameDashboardRange(
        { from: new Date(2026, 11, 1), to: today },
        defaultRange,
      ),
    ).toBe(false);
  });

  it('formats PHP currency values and compact axis ticks', () => {
    expect(formatDashboardCurrency(13232)).toBe('₱13,232');
    expect(formatDashboardCurrency(612.34)).toBe('₱612.34');
    expect(formatCompactAxisCurrency(0)).toBe('₱0');
    expect(formatCompactAxisCurrency(2500)).toBe('₱2.5K');
    expect(formatCompactAxisCurrency(-1_500_000)).toBe('-₱1.5M');
    expect(formatDeltaPercent(24.5, 1)).toBe('24.5%');
    expect(formatDeltaPercent(5612.25, 2)).toBe('>999%');
    expect(formatDeltaPercent(-1280, 1)).toBe('>999%');
  });

  it('formats readable date range labels and clamps stripe counts', () => {
    expect(
      formatRangeLabel(new Date(2026, 11, 23), new Date(2026, 11, 23)),
    ).toBe('Dec 23, 2026');
    expect(formatRangeLabel(new Date(2026, 6, 1), new Date(2026, 11, 23))).toBe(
      'Jul 1 - Dec 23, 2026',
    );
    expect(
      formatRangeLabel(new Date(2025, 11, 1), new Date(2026, 11, 23)),
    ).toBe('Dec 1, 2025 - Dec 23, 2026');
    expect(toStripeCount(0)).toBe(0);
    expect(toStripeCount(61.41)).toBe(12);
    expect(toStripeCount(120)).toBe(20);
    expect(getFirstName('Jane Doe')).toBe('Jane');
    expect(getFirstName('   ')).toBe('there');
  });

  it('preserves doctor honorific titles when formatting first names', () => {
    expect(getFirstName('Dr. Rafael Test')).toBe('Dr. Rafael');
    expect(getFirstName('Drg. Siti Rahma')).toBe('Drg. Siti');
    expect(getFirstName('Dra. Elena Cruz')).toBe('Dra. Elena');
    expect(getFirstName('Dr Maria Santos')).toBe('Dr Maria');
    expect(getFirstName('dr. santos')).toBe('dr. santos');
    expect(getFirstName('Dr.')).toBe('there');
  });

  it('builds local reservation deep-link search params with optional draft resume', () => {
    const localVisit = new Date(2026, 11, 26, 9, 30);

    expect(formatLocalIsoDate(localVisit)).toBe('2026-12-26');
    expect(buildReservationLinkSearch(localVisit, 'res-10')).toEqual({
      date: '2026-12-26',
      reservationId: 'res-10',
    });
    expect(buildReservationLinkSearch(localVisit, 'res-10', 'checkup')).toEqual(
      {
        date: '2026-12-26',
        reservationId: 'res-10',
        resume: 'checkup',
      },
    );
    expect(buildReservationLinkSearch(localVisit, 'res-10', 'record')).toEqual({
      date: '2026-12-26',
      reservationId: 'res-10',
      resume: 'record',
    });
  });

  it('formats doctor schedule, expiry, queue progress, and pending doc labels', () => {
    expect(
      formatDayOffRange(new Date(2026, 11, 28), new Date(2026, 11, 30)),
    ).toBe('Dec 28 – Dec 30, 2026');
    expect(formatDayOffRange(new Date(2026, 11, 28), null)).toBe(
      'Dec 28, 2026',
    );
    expect(formatExpiryBadgeText('EXPIRED', -5)).toBe('Expired 5d ago');
    expect(formatExpiryBadgeText('EXPIRING_SOON', 0)).toBe('Expires today');
    expect(formatExpiryBadgeText('EXPIRING_SOON', 14)).toBe('Expires in 14d');

    expect(
      getQueueProgressBadge({
        hasCheckup: true,
        hasCheckupDraft: false,
        hasRecord: true,
        hasRecordDraft: false,
      }).label,
    ).toBe('Record finalized');
    expect(
      getQueueProgressBadge({
        hasCheckup: true,
        hasCheckupDraft: false,
        hasRecord: false,
        hasRecordDraft: true,
      }).label,
    ).toBe('Record draft');
    expect(
      getQueueProgressBadge({
        hasCheckup: false,
        hasCheckupDraft: true,
        hasRecord: false,
        hasRecordDraft: false,
      }).label,
    ).toBe('Checkup draft');
    expect(
      getQueueProgressBadge({
        hasCheckup: false,
        hasCheckupDraft: false,
        hasRecord: false,
        hasRecordDraft: false,
      }).label,
    ).toBe('Not started');

    expect(getPendingDocMeta('checkup_draft', 'checkup').actionLabel).toBe(
      'Resume checkup',
    );
    expect(getPendingDocMeta('record_draft', 'record').actionLabel).toBe(
      'Resume record',
    );
    expect(getPendingDocMeta('missing_record', 'record').actionLabel).toBe(
      'Complete record',
    );
    expect(getPendingDocMeta('missing_record', 'checkup').actionLabel).toBe(
      'Start checkup',
    );
  });
});
