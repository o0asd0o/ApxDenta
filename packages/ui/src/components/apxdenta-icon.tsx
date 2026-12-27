import { cn } from '@repo/ui/lib/utils';
import type React from 'react';

type Props = {
  className?: string;
  variant?: 'default' | 'inverted';
  title?: string;
};

const ApxDentaIcon: React.FC<Props> = ({
  className,
  variant = 'default',
  title = 'ApxDenta',
}) => {
  const inverted = variant === 'inverted';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
      className={cn('size-6 shrink-0', className)}
    >
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="16"
        fill={inverted ? '#FFFFFF' : '#4258EB'}
      />
      <g transform="translate(10.8 11.2) scale(0.662)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M32 13.5C27.2 13.5 24.4 7.8 17.8 7.8C10.4 7.8 6.4 14.4 7.1 23.8C7.9 34.4 12.5 46.2 16.3 53.5C17.8 56.3 22 56.3 23.5 53.4L26.7 46.4C28.2 44.8 30 44 32 44C34 44 35.8 44.8 37.3 46.4L40.5 53.4C42 56.3 46.2 56.3 47.7 53.5C51.5 46.2 56.1 34.4 56.9 23.8C57.6 14.4 53.6 7.8 46.2 7.8C39.6 7.8 36.8 13.5 32 13.5ZM32 19.8L21.8 41.2C21.4 42 22.1 42.9 23 42.6C25.9 41.5 29 40.9 32 40.9C35 40.9 38.1 41.5 41 42.6C41.9 42.9 42.6 42 42.2 41.2L32 19.8Z"
          fill={inverted ? '#4258EB' : '#FFFFFF'}
        />
        <path
          d="M32 27L27.4 36.4C28.9 36 30.4 35.8 32 35.8C33.6 35.8 35.1 36 36.6 36.4L32 27Z"
          fill={inverted ? '#4258EB' : '#FFFFFF'}
        />
      </g>
    </svg>
  );
};

export { ApxDentaIcon, type Props as ApxDentaIconProps };
