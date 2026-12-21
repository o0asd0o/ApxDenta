import { z } from 'zod';

import type { AuthInstance } from '@/auth/auth-server';

const activeOrganizationIdSchema = z.string().min(1);

export const extractOrganizationInfoFromSession = (
  session: AuthInstance['$Infer']['Session'] | null,
) => {
  const sessionRecord = session?.session;

  const activeOrganizationId =
    sessionRecord && 'activeOrganizationId' in sessionRecord
      ? sessionRecord.activeOrganizationId
      : null;

  const parsed = activeOrganizationIdSchema.safeParse(activeOrganizationId);

  return parsed.success ? parsed.data : null;
};
