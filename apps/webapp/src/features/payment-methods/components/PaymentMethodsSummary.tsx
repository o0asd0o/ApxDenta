import { Building2, CheckCircle2, Landmark } from 'lucide-react';
import type React from 'react';

import { SummaryStat } from './SummaryStat';

type Props = {
  activeCount: number;
  bankAccountCount: number;
  linkedCount: number;
  enabledBankCount: number;
};

export const PaymentMethodsSummary: React.FC<Props> = ({
  activeCount,
  bankAccountCount,
  linkedCount,
  enabledBankCount,
}) => {
  return (
    <div className="grid gap-y-4 border-b border-gray-100 pb-6 @min-[42rem]:grid-cols-3 @min-[42rem]:divide-x @min-[42rem]:divide-gray-100 @min-[42rem]:py-5 @min-[42rem]:pb-8">
      <SummaryStat
        title="Active methods"
        value={activeCount}
        detail="Cash + enabled banks"
        icon={<CheckCircle2 className="size-5" />}
      />
      <SummaryStat
        title="Bank accounts"
        value={bankAccountCount}
        detail={`${enabledBankCount} enabled`}
        icon={<Building2 className="size-5" />}
      />
      <SummaryStat
        title="Linked to Clinic Accounts"
        value={linkedCount}
        detail={`of ${1 + bankAccountCount} total`}
        icon={<Landmark className="size-5" />}
      />
    </div>
  );
};

export default PaymentMethodsSummary;
