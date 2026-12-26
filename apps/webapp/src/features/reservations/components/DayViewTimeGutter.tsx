import React from 'react';

import { HOUR_HEIGHT, TIME_SLOTS } from './types';

const DayViewTimeGutter: React.FC = () => (
  <div className="sticky left-0 z-15 w-14 sm:w-20 shrink-0 border-r bg-gray-50">
    {TIME_SLOTS.map((slot) => (
      <div
        key={slot.hour}
        className="relative"
        style={{ height: `${HOUR_HEIGHT}px` }}
      >
        <span className="absolute left-2 sm:left-4 top-2 z-10 bg-gray-50 pr-1.5 sm:pr-2 text-xs font-medium leading-none text-gray-500">
          {slot.label}
        </span>
        <div className="absolute top-0 left-0 right-0 border-t border-gray-200" />
      </div>
    ))}
  </div>
);

export default DayViewTimeGutter;
