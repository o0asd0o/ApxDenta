import { createFileRoute, redirect } from '@tanstack/react-router';

import { Protected } from '@/features/protected/Protected';

export const Route = createFileRoute('/_protected')({
  beforeLoad: ({ context, location }) => {
    if (!context.auth) {
      throw redirect({
        to: '/login',
        search: { redirect: location.href },
      });
    }
  },
  component: Protected,
});
