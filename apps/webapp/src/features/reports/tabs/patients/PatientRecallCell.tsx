import type React from 'react';

import { formatShortDate } from '../../__helpers';

type Props = {
  needsRecall: boolean;
  nextVisitAt: Date | string | null;
};

const PatientRecallCell: React.FC<Props> = ({ needsRecall, nextVisitAt }) => {
  if (needsRecall) {
    return (
      <span className="inline-flex rounded-md border border-amber-200 bg-[#FFFBEB] px-2 py-0.5 text-xs font-medium text-[#B45309]">
        Recall due
      </span>
    );
  }

  if (nextVisitAt) {
    return (
      <span className="text-xs text-[#047857]">
        Booked {formatShortDate(nextVisitAt)}
      </span>
    );
  }

  return <span className="text-xs text-slate-600">Up to date</span>;
};

export default PatientRecallCell;
