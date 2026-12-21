import type * as React from 'react';

export type TimelineSize = 'sm' | 'md' | 'lg';

export type TimelineStatus = 'completed' | 'in-progress' | 'pending';

export type TimelineColor =
  | 'primary'
  | 'secondary'
  | 'muted'
  | 'accent'
  | 'destructive';

export interface TimelineElement {
  id: number;
  date: string;
  title: string;
  description: string;
  icon?: React.ReactNode | (() => React.ReactNode);
  status?: TimelineStatus;
  color?: TimelineColor;
  size?: TimelineSize;
  loading?: boolean;
  error?: string;
}
