import type React from 'react';

import DisclosureSection from '@/components/DisclosureSection';
import ReservationId from '@/components/ReservationId';

import { money } from '../accounts/__helpers';
import { fee, lineTotal } from './__helpers';
import type { Bill } from './__types';

type Props = { bill: Bill };

const BillItems: React.FC<Props> = ({ bill }) => {
  return (
    <div className="overflow-hidden rounded-xl border">
      <div className="flex flex-wrap items-center justify-between bg-slate-50 px-3 py-2 font-medium">
        <span>{fee[bill.billType]}</span>
        <ReservationId id={bill.reservationId} />
      </div>
      <div className="divide-y px-3">
        {(['Treatment', 'Component', 'Medicine'] as const).map((category) => {
          const lines = bill.items.filter((item) => item.category === category);

          return (
            lines.length > 0 && (
              <DisclosureSection
                key={category}
                title={
                  category +
                  ' (' +
                  lines.length +
                  ') · ' +
                  money(lineTotal(lines), true)
                }
              >
                {lines.map((item, index) => (
                  <p key={index} className="flex justify-between gap-2 pb-3">
                    <span className="wrap-anywhere">
                      {item.name} × {item.quantity}
                    </span>
                    <span>
                      {Number(item.amount)
                        ? money(item.amount, true)
                        : 'Included'}
                    </span>
                  </p>
                ))}
              </DisclosureSection>
            )
          );
        })}
        <div className="flex justify-between py-3 font-bold">
          <span>Total</span>
          {money(bill.amount, true)}
        </div>
      </div>
    </div>
  );
};

export default BillItems;
