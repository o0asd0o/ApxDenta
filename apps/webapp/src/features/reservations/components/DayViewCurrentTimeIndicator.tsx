import React from 'react';

type Props = {
  top: number;
  timeLabel: string;
};

const DayViewCurrentTimeIndicator: React.FC<Props> = ({ top, timeLabel }) => (
  <div
    className="absolute left-0 right-0 z-10 pointer-events-none"
    style={{ top: `${top}px` }}
  >
    <div className="relative flex items-center">
      <div className="sticky left-0 flex w-20 justify-center">
        <span className="text-[10px] text-red-500 font-medium bg-red-50 px-1 rounded">
          {timeLabel}
        </span>
      </div>
      <div className="flex-1 h-0.5 bg-red-500 relative">
        <div className="absolute -left-1.5 -top-1 w-3 h-3 bg-red-500 rounded-full" />
      </div>
    </div>
  </div>
);

export default DayViewCurrentTimeIndicator;
