import { Button, Skeleton } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Edit3 } from 'lucide-react';
import type React from 'react';

import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { useSheetDismiss } from '@/components/dialog/use-sheet-dismiss';
import { AssetThumbnail } from '@/components/inventory/AssetThumbnail';
import { useTRPC } from '@/lib/trpc';

import { formatDetailDate } from '../__helpers';
import { PeripheralStatusBadge } from '../components/PeripheralStatusBadge';
import { SetUnitLabel } from '../components/SetUnitLabel';
import { ReservationPreview } from './ReservationPreview';

type Props = {
  id: string;
  onClose: () => void;
};

const ViewPeripheralSetSheet: React.FC<Props> = ({ id, onClose }) => {
  const trpc = useTRPC();
  const { drawerProps } = useSheetDismiss(onClose);

  const { data, isLoading, isError } = useQuery({
    ...trpc.peripherals.getManagedPeripheralSet.queryOptions({ id }),
    refetchOnMount: 'always',
  });

  const set = data?.data;

  return (
    <DialogDrawer {...drawerProps} title="Peripheral Set Details">
      {isLoading ? (
        <Skeleton className="h-32" />
      ) : isError || !set ? (
        <p role="alert" className="text-sm text-destructive">
          Unable to load this peripheral set.
        </p>
      ) : (
        <div className="min-w-0 divide-y text-sm [overflow-wrap:anywhere] [&>section]:space-y-3 [&>section]:py-5 [&_h3]:font-semibold">
          <div className="flex items-center gap-3 pb-5 pt-1">
            <AssetThumbnail category="MAIN_EQUIPMENT" />
            <div className="min-w-0 flex-1 space-y-1">
              <h3 className="text-base leading-snug">{set.name}</h3>
              <PeripheralStatusBadge
                status={set.isActive ? 'ACTIVE' : 'ARCHIVED'}
              />
            </div>
            {set.isActive && (
              <Button variant="outline" asChild>
                <Link
                  to="/peripherals/peripheral-sets/$peripheralSetId/edit"
                  params={{ peripheralSetId: id }}
                  onClick={onClose}
                  resetScroll={false}
                >
                  <Edit3 className="mr-1.5 size-4" />
                  Edit
                </Link>
              </Button>
            )}
          </div>
          <section>
            <h3>Set details</h3>
            {set.description && (
              <p className="whitespace-pre-wrap">{set.description}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Created {formatDetailDate(set.createdAt)}
            </p>
          </section>
          <section>
            <h3>Assigned units ({set.assignedUnits.length})</h3>
            {set.assignedUnits.length === 0 ? (
              <p className="text-muted-foreground">No units assigned.</p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {set.assignedUnits.map((unit) => (
                  <li key={unit.id} className="py-3 first:pt-0 last:pb-0">
                    <SetUnitLabel unit={unit} />
                  </li>
                ))}
              </ul>
            )}
          </section>
          <ReservationPreview
            count={Number(set.reservationCount)}
            items={set.recentReservations.map((item) => ({
              ...item,
              patient: item.patient && {
                ...item.patient,
                name: `${item.patient.firstName} ${item.patient.lastName}`,
              },
            }))}
          />
        </div>
      )}
    </DialogDrawer>
  );
};

export default ViewPeripheralSetSheet;
