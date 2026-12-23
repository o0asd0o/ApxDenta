import { BadgeAlert, BadgeCheck } from 'lucide-react';
import type React from 'react';

import { cn } from '@/lib/utils';

type Props = {
  variant?: 'success' | 'error';
  label?: string;
  className?: string;
};

export const StatusIllustration: React.FC<Props> = ({
  variant = 'success',
  label,
  className,
}) => {
  const isError = variant === 'error';

  return (
    <div
      aria-live={label ? 'polite' : undefined}
      className={cn(
        'relative mx-auto grid size-28 place-items-center',
        className,
      )}
    >
      {label && <span className="sr-only">{label}</span>}
      {isError ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 144 144"
          className="absolute inset-0 size-full text-rose-400"
          fill="currentColor"
        >
          <path
            d="M14 28l9 9m0-9l-9 9M121 106l8 8m0-8l-8 8M18 112l-7 7M124 24l6-8"
            stroke="currentColor"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx="7" cy="72" r="3" />
          <circle cx="42" cy="14" r="2.5" />
          <circle cx="106" cy="12" r="3" />
          <circle cx="137" cy="64" r="2.5" />
          <circle cx="96" cy="135" r="2.5" />
          <circle cx="42" cy="130" r="3" />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 144 144"
          className="absolute inset-0 size-full text-emerald-400"
          fill="currentColor"
        >
          <path
            d="M10 18q12 11 7 13t-4-4 12 4m96 86q11 0 12 10t9 2M20 116l-8 8m109-89 6-9"
            stroke="currentColor"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx="5" cy="74" r="3" />
          <circle cx="40" cy="15" r="2" />
          <circle cx="109" cy="10" r="3" />
          <circle cx="137" cy="62" r="2" />
          <circle cx="126" cy="96" r="3" />
          <circle cx="93" cy="137" r="2" />
          <circle cx="29" cy="99" r="2" />
          <circle cx="44" cy="131" r="3" />
        </svg>
      )}
      {isError ? (
        <BadgeAlert
          aria-hidden="true"
          className="size-[89%] fill-[#e5484d] text-white"
          strokeWidth={1.4}
        />
      ) : (
        <BadgeCheck
          aria-hidden="true"
          className="size-[89%] fill-[#16bfa4] text-white"
          strokeWidth={1.4}
        />
      )}
    </div>
  );
};

export default StatusIllustration;
