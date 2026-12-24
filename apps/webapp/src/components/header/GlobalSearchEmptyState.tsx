import { Button } from '@repo/ui/components';
import type React from 'react';

type Props = {
  query: string;
  onClearQuery: () => void;
};

const GlobalSearchEmptyState: React.FC<Props> = ({ query, onClearQuery }) => {
  const trimmed = query.trim();

  return (
    <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
      <p className="text-sm font-medium text-foreground">
        No results for &ldquo;{trimmed}&rdquo;
      </p>
      <p className="max-w-xs text-xs text-muted-foreground">
        Try searching by patient name, doctor or staff member, treatment, stock
        item, or page name.
      </p>
      {trimmed && (
        <Button
          type="button"
          variant="outline"
          onClick={onClearQuery}
          className="mt-1 h-8 px-3 text-xs"
        >
          Clear search
        </Button>
      )}
    </div>
  );
};

export default GlobalSearchEmptyState;
