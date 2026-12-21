import { describe, expect, it } from 'vitest';

import { historyDatePresets } from './__helpers';

describe('Reservation history date presets', () => {
  const presets = historyDatePresets(new Date(2024, 2, 6, 14, 30));
  const today = new Date(2024, 2, 6);
  const yesterday = new Date(2024, 2, 5);

  it.each([
    ['Today', today, today],
    ['Yesterday', yesterday, yesterday],
    ['Last 7 days', new Date(2024, 1, 29), today],
    ['Last 30 days', new Date(2024, 1, 6), today],
    ['This week', new Date(2024, 2, 4), today],
    ['Last week', new Date(2024, 1, 26), new Date(2024, 2, 3)],
    ['This month', new Date(2024, 2, 1), today],
    ['Last month', new Date(2024, 1, 1), new Date(2024, 1, 29)],
  ])('%s uses inclusive local dates', (label, from, to) => {
    expect(presets).toContainEqual({ label, dateRange: { from, to } });
  });

  it('keeps Sunday in the week that began the previous Monday', () => {
    const sunday = new Date(2023, 0, 1);
    expect(historyDatePresets(sunday)).toContainEqual({
      label: 'This week',
      dateRange: { from: new Date(2022, 11, 26), to: sunday },
    });
  });
});
