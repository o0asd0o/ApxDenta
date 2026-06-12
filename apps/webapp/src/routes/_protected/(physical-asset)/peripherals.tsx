import { Outlet, createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute(
  '/_protected/(physical-asset)/peripherals',
)({
  component: Outlet,
});
