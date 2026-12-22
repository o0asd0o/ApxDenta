import { createFileRoute } from '@tanstack/react-router';
import type React from 'react';

import BillDrawer from '@/features/sales/BillDrawer';

const BillDetails: React.FC = () => {
  const { billId } = Route.useParams();
  const navigate = Route.useNavigate();

  return (
    <BillDrawer
      key={billId}
      billId={Number(billId)}
      close={() => navigate({ to: '/accounts' })}
    />
  );
};

export const Route = createFileRoute('/_protected/(finance)/bills/$billId')({
  component: BillDetails,
});
