import { createFileRoute } from '@tanstack/react-router';

import MyProfile from '@/features/staff/view/MyProfile';

export const Route = createFileRoute('/_protected/my-profile')({
  component: MyProfile,
});
