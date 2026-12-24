import { z } from 'zod';

export const REPORT_TABS = [
  'clinical',
  'patients',
  'providers',
  'financial',
  'inventory',
] as const;

export const reportTabSchema = z.enum(REPORT_TABS);

export type ReportTab = z.infer<typeof reportTabSchema>;

export const isValidTimeZone = (timeZone: string) => {
  try {
    new Intl.DateTimeFormat('en', { timeZone });

    return true;
  } catch {
    return false;
  }
};

export const reportDateRangeBaseSchema = z.object({
  from: z.date(),
  until: z.date(),
  timeZone: z.string().max(100).refine(isValidTimeZone, {
    message: 'Invalid time zone',
  }),
});

export const reportDateRangeInputSchema = reportDateRangeBaseSchema.refine(
  ({ from, until }) => from < until,
  {
    message: 'End date must follow start date',
    path: ['until'],
  },
);

export type ReportDateRangeInput = z.infer<typeof reportDateRangeInputSchema>;
