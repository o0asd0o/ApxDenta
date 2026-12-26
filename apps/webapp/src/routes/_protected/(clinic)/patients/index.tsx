import { createFileRoute } from '@tanstack/react-router';

import LoadingCard from '@/components/LoaderCard';
import Patients from '@/features/patients/Patients';

export const Route = createFileRoute('/_protected/(clinic)/patients/')({
  component: Patients,
  loader: async ({ context }) => {
    if (context.trpc) {
      const viewer = context.queryClient.getQueryData(
        context.trpc.staffs.getViewerContext.queryKey(),
      );

      await context.queryClient.ensureQueryData(
        context.trpc.patients.getAllPatients.queryOptions({
          isActive: true,
          scope: viewer?.data.role === 'doctor' ? 'mine' : 'all',
          search: '',
          perPage: 10,
          page: 1,
        }),
      );
    }
  },
  pendingComponent: () => (
    <div className="flex h-[500px] justify-center items-center w-full">
      <LoadingCard />
    </div>
  ),
});
