import { createFileRoute, redirect } from '@tanstack/react-router';

import { Protected } from '@/features/protected/Protected';
import { canOpenWorkspace } from '@/lib/workspace-access';

export const Route = createFileRoute('/_protected')({
  beforeLoad: async ({ context, location }) => {
    if (!context.auth) {
      throw redirect({
        to: '/login',
        search: { redirect: location.href },
      });
    }

    if (!context.trpc) throw redirect({ to: '/login' });

    const viewer = await context.queryClient.fetchQuery(
      context.trpc.staffs.getViewerContext.queryOptions(undefined, {
        staleTime: 60000,
      }),
    );

    if (!canOpenWorkspace(location.pathname, viewer.data))
      throw redirect({ to: '/dashboard' });
  },
  component: Protected,
});
