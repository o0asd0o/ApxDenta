import { Button, Card, CardContent } from '@repo/ui/components';
import { ArrowRight, LayoutTemplate } from 'lucide-react';
import type React from 'react';
import { Link } from '@tanstack/react-router';

type Props = {
  eyebrow: string;
  title: string;
  description: string;
  actionLabel: string;
  actionTo:
    | '/peripherals/inventory/new'
    | '/peripherals/peripheral-sets/new';
  highlights: [string, string, string];
};

export const PeripheralsTabShell: React.FC<Props> = ({
  eyebrow,
  title,
  description,
  actionLabel,
  actionTo,
  highlights,
}) => {
  return (
    <div className="flex flex-1 flex-col gap-5">
      <Card className="overflow-hidden border-primary-100 bg-linear-to-br from-white via-primary-50/35 to-white py-0 shadow-sm">
        <CardContent className="grid gap-6 px-6 py-6 md:grid-cols-[minmax(0,1.5fr)_minmax(18rem,1fr)] md:px-8 md:py-8">
          <div className="space-y-4">
            <div className="inline-flex rounded-full border border-primary-200 bg-white/80 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
              {eyebrow}
            </div>

            <div className="space-y-2">
              <h1 className="max-w-3xl text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                {title}
              </h1>
              <p className="max-w-2xl text-sm leading-6 text-muted-foreground md:text-base">
                {description}
              </p>
            </div>

            <Button asChild className="w-fit gap-2">
              <Link to={actionTo}>
                {actionLabel}
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-3 rounded-2xl border border-primary-100/80 bg-white/80 p-4 shadow-sm backdrop-blur">
            {highlights.map((highlight) => (
              <div
                key={highlight}
                className="rounded-xl border border-dashed border-primary-100 bg-primary-50/40 px-4 py-3 text-sm text-muted-foreground"
              >
                {highlight}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="flex flex-1 border-dashed border-primary-100/80 bg-white/90 shadow-sm">
        <CardContent className="flex flex-1 flex-col justify-between gap-6 px-6 py-6 md:px-8 md:py-8">
          <div className="space-y-3">
            <div className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary-50 text-primary">
              <LayoutTemplate className="size-5" />
            </div>

            <div className="space-y-2">
              <h2 className="text-lg font-semibold text-foreground">
                Routed list foundation is in place
              </h2>
              <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
                This shell intentionally stops at route, tab, and page-frame setup.
                Search, filters, pagination, sorting, cards, and archive actions
                will mount here once the dedicated list implementation lands.
              </p>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-xl border bg-muted/20 px-4 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Route shell
              </p>
              <p className="mt-2 text-sm text-foreground">
                `/peripherals` now owns the tabbed admin surface.
              </p>
            </div>

            <div className="rounded-xl border bg-muted/20 px-4 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Create flow
              </p>
              <p className="mt-2 text-sm text-foreground">
                Create pages are dedicated routes, not sheets or dialogs.
              </p>
            </div>

            <div className="rounded-xl border bg-muted/20 px-4 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Edit flow
              </p>
              <p className="mt-2 text-sm text-foreground">
                Edit routes validate ids and prefetch the record detail contract.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
