import { Card, CardContent } from '@repo/ui/components';
import { Clock, DollarSign, DoorOpen, Package } from 'lucide-react';
import type React from 'react';

import CompactValue from '@/components/CompactValue';
import { cn } from '@/lib/utils';

type Props = {
  totalPrice: number | null;
  canViewPricing: boolean;
  duration: number;
  visits: string | number;
  componentsCount: number;
};

const ViewTreatmentStats: React.FC<Props> = ({
  totalPrice,
  canViewPricing,
  duration,
  visits,
  componentsCount,
}) => {
  const showPriceCard = canViewPricing && totalPrice !== null;

  return (
    <div
      className={cn(
        'grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6',
        showPriceCard ? 'lg:grid-cols-4' : 'lg:grid-cols-3',
      )}
    >
      {showPriceCard && (
        <Card className="py-0">
          <CardContent className="p-5 py-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">
                  Starting Price
                </p>
                <p className="text-2xl font-semibold mt-1">
                  <CompactValue
                    value={totalPrice}
                    format="currency"
                    fixedDecimals
                  />
                </p>
              </div>
              <div className="p-3 rounded-lg">
                <DollarSign className="size-10 md:size-12 text-gray-200" />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="py-0">
        <CardContent className="p-5 py-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">
                Duration
              </p>
              <p className="text-2xl font-semibold mt-1">{duration} hr</p>
            </div>
            <div className="p-3 rounded-lg">
              <Clock className="size-10 md:size-12 text-gray-200" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="py-0">
        <CardContent className="p-5 py-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">
                Visits
              </p>
              <p className="text-2xl font-semibold mt-1">{visits}</p>
            </div>
            <div className="p-3 rounded-lg">
              <DoorOpen className="size-10 md:size-12 text-gray-200" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="py-0">
        <CardContent className="p-5 py-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">
                Components
              </p>
              <p className="text-2xl font-semibold mt-1">
                <CompactValue value={componentsCount} />
              </p>
            </div>
            <div className="p-3 rounded-lg">
              <Package className="size-10 md:size-12 text-gray-200" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ViewTreatmentStats;
