import type {
  DayPickerRangeProps,
  DayPickerSingleProps,
} from 'react-day-picker';

export type OmitKeys<T, K extends keyof T> = {
  [P in keyof T as P extends K ? never : P]: T[P];
};

export type KeysToOmit = 'showWeekNumber' | 'captionLayout' | 'mode';

export type SingleProps = OmitKeys<DayPickerSingleProps, KeysToOmit>;

export type RangeProps = OmitKeys<DayPickerRangeProps, KeysToOmit>;

export type CalendarProps =
  | ({
      mode: 'single';
    } & SingleProps)
  | ({
      mode?: undefined;
    } & SingleProps)
  | ({
      mode: 'range';
    } & RangeProps);
