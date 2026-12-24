import { createFileRoute } from '@tanstack/react-router';
import React from 'react';

const Expenses = React.lazy(() => import('@/features/expenses/Expenses'));

export const Route = createFileRoute('/_protected/(finance)/expenses')({
  component: Expenses,
});
