import { cn } from '@repo/ui/lib/utils';
import type React from 'react';

import { ApxDentaIcon } from './apxdenta-icon';

type Props = {
  className?: string;
  iconClassName?: string;
  textClassName?: string;
  showText?: boolean;
  variant?: 'default' | 'inverted';
};

const ApxDentaLogo: React.FC<Props> = ({
  className,
  iconClassName,
  textClassName,
  showText = true,
  variant = 'default',
}) => (
  <span className={cn('inline-flex items-center gap-2.5', className)}>
    <ApxDentaIcon className={iconClassName} variant={variant} />
    {showText && (
      <span
        className={cn(
          'text-lg leading-none tracking-[-0.03em] font-semibold',
          variant === 'inverted' ? 'text-white' : 'text-slate-900',
          textClassName,
        )}
      >
        <span
          className={cn(
            'font-extrabold',
            variant === 'inverted' ? 'text-white' : 'text-primary',
          )}
        >
          Apx
        </span>
        Denta
      </span>
    )}
  </span>
);

export { ApxDentaLogo, type Props as ApxDentaLogoProps };
