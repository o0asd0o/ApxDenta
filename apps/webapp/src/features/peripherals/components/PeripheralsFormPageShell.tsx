import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import { CircleAlert, FilePenLine } from 'lucide-react';
import type React from 'react';

type Props = {
  sectionLabel: string;
  title: string;
  description: string;
  mode: 'create' | 'edit';
  recordLabel?: string;
};

export const PeripheralsFormPageShell: React.FC<Props> = ({
  sectionLabel,
  title,
  description,
  mode,
  recordLabel,
}) => {
  return (
    <div className="flex flex-1 flex-col gap-6 px-5 py-5 md:px-6 md:py-6">
      <div className="flex flex-col gap-4">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/peripherals">Peripherals</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{sectionLabel}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="flex flex-col gap-4 rounded-2xl border border-primary-100 bg-linear-to-r from-white via-primary-50/25 to-white p-6 shadow-sm lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <div className="inline-flex rounded-full border border-primary-200 bg-white/80 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
              {mode === 'create' ? 'Create route' : 'Edit route'}
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                {title}
              </h1>
              <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                {description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button asChild variant="secondary">
              <Link to="/peripherals">Cancel</Link>
            </Button>
            <Button disabled>Save</Button>
          </div>
        </div>
      </div>

      <Card className="border-dashed border-primary-100/80 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <FilePenLine className="size-5 text-primary" />
            Page scaffold only
          </CardTitle>
          <CardDescription>
            Task 7 establishes the routed page frame. The actual form sections,
            validation wiring, and mutation flow are intentionally deferred.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(18rem,1fr)]">
          <div className="rounded-2xl border bg-muted/15 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Planned page body
            </p>
            <div className="mt-4 space-y-3">
              <div className="h-12 rounded-xl border border-dashed bg-white/70" />
              <div className="h-12 rounded-xl border border-dashed bg-white/70" />
              <div className="h-28 rounded-xl border border-dashed bg-white/70" />
            </div>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 inline-flex size-9 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <CircleAlert className="size-4" />
              </div>
              <div className="space-y-2">
                <p className="text-sm font-semibold text-foreground">
                  Route contract established
                </p>
                <p className="text-sm leading-6 text-muted-foreground">
                  {recordLabel
                    ? `This page is already mounted for ${recordLabel} and ready to accept the real edit form in the next task.`
                    : 'This route is ready for the real create form to be mounted in the next task.'}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PeripheralsFormPageShell;
