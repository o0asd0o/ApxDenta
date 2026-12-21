import type { DateRangePreset } from '@repo/ui/components';
import dayjs from 'dayjs';

import { getWeekStart } from '../components/__helpers';

export const historyDatePresets = (date: Date): DateRangePreset[] => {
  const today = dayjs(date).startOf('day');
  const yesterday = today.subtract(1, 'day');
  const monday = dayjs(getWeekStart(today.toDate()));
  const monthStart = today.startOf('month');

  const preset = (label: string, from: dayjs.Dayjs, to = today) => ({
    label,
    dateRange: { from: from.toDate(), to: to.toDate() },
  });

  return [
    preset('Today', today),
    preset('Yesterday', yesterday, yesterday),
    preset('Last 7 days', today.subtract(6, 'day')),
    preset('Last 30 days', today.subtract(29, 'day')),
    preset('This week', monday),
    preset('Last week', monday.subtract(1, 'week'), monday.subtract(1, 'day')),
    preset('This month', monthStart),
    preset(
      'Last month',
      monthStart.subtract(1, 'month'),
      monthStart.subtract(1, 'day'),
    ),
  ];
};
