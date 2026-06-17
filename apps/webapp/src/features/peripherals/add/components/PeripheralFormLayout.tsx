import { Button } from '@repo/ui/components';
import { Loader2, Save, X } from 'lucide-react';
import React from 'react';

type Props = {
  title: string;
  onCancel?: () => void;
  isSubmitting: boolean;
  left: React.ReactNode;
  right: React.ReactNode;
  belowGrid?: React.ReactNode;
};

export const PeripheralFormLayout: React.FC<Props> = ({
  title,
  onCancel,
  isSubmitting,
  left,
  right,
  belowGrid,
}) => {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-foreground md:text-2xl">
          {title}
        </h1>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => (onCancel ? onCancel() : undefined)}
            disabled={isSubmitting}
          >
            <X className="mr-1.5 size-4" aria-hidden />
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            isLoading={isSubmitting}
            loadingText="Saving..."
          >
            {!isSubmitting ? (
              <Save className="mr-1.5 size-4" aria-hidden />
            ) : (
              <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden />
            )}
            Save
          </Button>
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="flex flex-col gap-5 md:col-span-1">{left}</div>
        <div className="flex flex-col gap-8 md:col-span-2">{right}</div>
      </div>

      {belowGrid ? <div className="mt-2">{belowGrid}</div> : null}
    </div>
  );
};
