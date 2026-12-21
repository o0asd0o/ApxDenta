import { createFileRoute } from '@tanstack/react-router';

import Accounts from '@/features/accounts/Accounts';

export const Route = createFileRoute('/_protected/(finance)/accounts')({
  component: Accounts,
});
