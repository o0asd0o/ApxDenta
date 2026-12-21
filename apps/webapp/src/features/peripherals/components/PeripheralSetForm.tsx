import { Button, Skeleton } from '@repo/ui/components';
import { skipToken, useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import type React from 'react';

import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { useSheetDismiss } from '@/components/dialog/use-sheet-dismiss';
import { useTRPC } from '@/lib/trpc';

import { PeripheralSetEditor } from './PeripheralSetEditor';

type Props = {
  setId?: string;
};

export const PeripheralSetForm: React.FC<Props> = ({ setId }) => {
  const navigate = useNavigate();
  const trpc = useTRPC();

  const back = () =>
    navigate({
      to: '/peripherals',
      search: { tab: 'peripheral-sets' },
      replace: true,
      resetScroll: false,
    });

  const { drawerProps } = useSheetDismiss(back);

  const { data, isLoading, error, refetch } = useQuery(
    trpc.peripherals.getManagedPeripheralSet.queryOptions(
      setId ? { id: setId } : skipToken,
    ),
  );

  if (setId && (isLoading || error || !data?.data.isActive)) {
    return (
      <DialogDrawer {...drawerProps} title="Edit Peripheral Set">
        {isLoading ? (
          <Skeleton className="h-32" />
        ) : (
          <div className="space-y-3 text-sm">
            <p role="alert">
              {error
                ? 'Unable to load this peripheral set.'
                : 'This peripheral set is archived.'}
            </p>
            {error && (
              <Button variant="outline" onClick={() => void refetch()}>
                Retry
              </Button>
            )}
          </div>
        )}
      </DialogDrawer>
    );
  }

  return <PeripheralSetEditor detail={data?.data} onClose={back} />;
};

export default PeripheralSetForm;
