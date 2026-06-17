import type { LucideIcon } from 'lucide-react';
import React from 'react';

type SectionCardTone = 'default' | 'muted' | 'accent';

type Props = {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description?: string;
  tone?: SectionCardTone;
  actions?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

const TONE_CLASSES: Record<SectionCardTone, string> = {
  default: 'border-primary-100/80 bg-white/95 shadow-sm',
  muted: 'border-primary-100/60 bg-primary-50/20 shadow-sm',
  accent:
    'border-primary-200/70 bg-linear-to-r from-white via-primary-50/35 to-white shadow-sm',
};

const ICON_BG: Record<SectionCardTone, string> = {
  default: 'bg-primary-50 text-primary',
  muted: 'bg-primary-50/70 text-primary',
  accent: 'bg-primary text-primary-foreground',
};

export const FormSectionCard: React.FC<Props> = ({
  icon: Icon,
  eyebrow,
  title,
  description,
  tone = 'default',
  actions,
  children,
  footer,
}) => {
  return (
    <section
      className={`flex flex-col gap-5 rounded-2xl border px-5 py-5 md:px-6 md:py-6 ${TONE_CLASSES[tone]}`}
    >
      <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3">
          <div
            className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl ${ICON_BG[tone]}`}
          >
            <Icon className="size-4.5" aria-hidden />
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              {eyebrow}
            </span>
            <h2 className="text-base font-semibold leading-tight text-foreground md:text-lg">
              {title}
            </h2>
            {description ? (
              <p className="mt-1 text-xs leading-5 text-muted-foreground md:text-sm">
                {description}
              </p>
            ) : null}
          </div>
        </div>
        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {actions}
          </div>
        ) : null}
      </header>
      <div className="flex flex-col gap-4">{children}</div>
      {footer ? (
        <div className="rounded-xl border border-dashed border-primary-100 bg-white/70 px-4 py-3 text-xs text-muted-foreground">
          {footer}
        </div>
      ) : null}
    </section>
  );
};
