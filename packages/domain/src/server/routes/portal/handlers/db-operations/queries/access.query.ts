import { createHash } from 'node:crypto';

import { sql } from 'kysely';

import type { DatabaseInstance } from '@/db';
import type { TrpcContextSession } from '@/server/types';

export type Scope = {
  db: DatabaseInstance;
  patientId: string;
  organizationId: string;
};

export const digest = (value: string) =>
  createHash('sha256').update(value).digest('hex');

export function activeAccess(db: DatabaseInstance) {
  return db
    .selectFrom('PortalAccess as a')
    .innerJoin('Patient as p', 'p.id', 'a.patientId')
    .whereRef('p.organizationId', '=', 'a.organizationId')
    .whereRef(sql<string>`lower(trim(p.email))`, '=', 'a.email')
    .where('p.status', '!=', 'INACTIVE');
}

export async function portalIdentity({
  db,
  portalToken,
  resHeaders,
}: TrpcContextSession) {
  resHeaders?.set('Cache-Control', 'private, no-store');

  if (!portalToken) return null;

  const patient = await activeAccess(db)
    .innerJoin('organization as o', 'o.id', 'a.organizationId')
    .innerJoin('account as link', 'link.id', 'a.accountId')
    .whereRef('p.accountId', '=', 'link.id')
    .where('a.sessionDigest', '=', digest(portalToken))
    .where('a.expiresAt', '>', new Date())
    .select([
      'a.patientId',
      'a.organizationId',
      'a.reminders',
      'a.readAt',
      'a.expiresAt',
      'p.firstName',
      'p.lastName',
      'p.phoneNumber',
      'p.address',
      'p.age',
      'p.email',
      'o.name as clinic',
      'o.address as clinicAddress',
    ])
    .executeTakeFirst();

  return patient ?? null;
}
