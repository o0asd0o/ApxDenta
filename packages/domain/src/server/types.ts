import type { AuthInstance } from '@/auth/auth-server';
import type { DatabaseInstance } from '@/db';

import type { Viewer } from './common/access';

export type Roles = 'genStaff' | 'doctor' | 'owner' | 'admin';

export type TrpcContextSession = {
  viewer?: Viewer;
  db: DatabaseInstance;
  session: AuthInstance['$Infer']['Session'] | null;
  organizationId: string | null;
};

export type TRPCContext = {
  auth: AuthInstance;
  db: DatabaseInstance;
  headers: Headers;
};

export type HandlerType<T> = {
  input: T;
  ctx: TrpcContextSession;
};
