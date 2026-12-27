import type { AuthInstance } from '@/auth/auth-server';
import type { DatabaseInstance } from '@/db';

import type { Viewer } from './common/access';

export type Roles = 'genStaff' | 'doctor' | 'owner' | 'admin';

export type TrpcContextSession = {
  viewer?: Viewer;
  portalToken?: string;
  resHeaders?: Headers;
  db: DatabaseInstance;
  session: AuthInstance['$Infer']['Session'] | null;
  organizationId: string | null;
};

export type TRPCContext = {
  auth: AuthInstance | null;
  db: DatabaseInstance;
  headers: Headers;
  resHeaders?: Headers;
};

export type HandlerType<T> = {
  input: T;
  ctx: TrpcContextSession;
};
