import { createHmac, randomInt, randomBytes } from 'node:crypto';

import { sql } from 'kysely';

import type { DatabaseInstance } from '@/db';
import * as errors from '@/server/common/errors';
import mailer from '@/server/common/lib/mailer';
import type { TrpcContextSession } from '@/server/types';

import { activeAccess, digest, type Scope } from '../queries/access.query';

const minute = 60000;
const lifetime = 3600;

export async function invite(
  { db, organizationId, patientId }: Scope,
  revoke: boolean,
) {
  const patient = await db
    .selectFrom('Patient')
    .select(['email', 'status', 'accountId'])
    .where('id', '=', patientId)
    .where('organizationId', '=', organizationId)
    .executeTakeFirst();

  if (!patient) throw errors.notFound('Patient');

  if (revoke) {
    await db
      .deleteFrom('PortalAccess')
      .where('patientId', '=', patientId)
      .where('organizationId', '=', organizationId)
      .execute();

    return;
  }

  if (patient.status === 'INACTIVE')
    throw errors.invalid(
      'Patient',
      'Activate this patient before inviting them.',
    );
  const email = patient.email.trim().toLowerCase();

  const row = {
    patientId,
    organizationId,
    email,
    accountId: patient.accountId,
  };

  const enabled = await db
    .insertInto('PortalAccess')
    .values(row)
    .onConflict((c) => c.column('patientId').doNothing())
    .returning('patientId')
    .executeTakeFirst();

  try {
    await mailer.sendPortalEmail(email);
  } catch (error) {
    if (enabled)
      await db
        .deleteFrom('PortalAccess')
        .where('patientId', '=', patientId)
        .where('organizationId', '=', organizationId)
        .where('email', '=', email)
        .where('sessionDigest', 'is', null)
        .execute();
    throw error;
  }
}

async function codeDigest(email: string, code: string) {
  const { env } = await import('@/env');

  return createHmac('sha256', env.SERVER_AUTH_SECRET)
    .update('portal:' + email + ':' + code)
    .digest('hex');
}

export async function sendCode(db: DatabaseInstance, email: string) {
  const code = randomInt(10000000, 100000000).toString();

  const issued = await db
    .updateTable('PortalAccess')
    .set({
      codeDigest: await codeDigest(email, code),
      sentAt: new Date(),
      attempts: 0,
    })
    .where(
      'patientId',
      'in',
      activeAccess(db).select('a.patientId').where('a.email', '=', email),
    )
    .where('email', '=', email)
    .where((eb) =>
      eb.or([
        eb('sentAt', 'is', null),
        eb('sentAt', '<', new Date(Date.now() - minute)),
      ]),
    )
    .returning('patientId')
    .executeTakeFirst();

  if (issued)
    await mailer.sendPortalEmail(email, code).catch(() => {
      console.error('Portal email delivery failed');
    });
}

async function linkAccount(
  db: DatabaseInstance,
  email: string,
  patientId: string,
  name: string,
) {
  const now = new Date();

  const user =
    (await db
      .insertInto('user')
      .values({
        id: crypto.randomUUID(),
        name,
        email,
        emailVerified: true,
        createdAt: now,
        updatedAt: now,
      })
      .onConflict((c) => c.column('email').doNothing())
      .returning('id')
      .executeTakeFirst()) ??
    (await db
      .selectFrom('user')
      .where('email', '=', email)
      .select('id')
      .executeTakeFirstOrThrow());

  const existing = await db
    .selectFrom('account')
    .where('providerId', '=', 'patient-portal')
    .where('userId', '=', user.id)
    .where('accountId', '=', patientId)
    .select('id')
    .executeTakeFirst();

  const id = existing?.id ?? crypto.randomUUID();

  if (!existing)
    await db
      .insertInto('account')
      .values({
        id,
        accountId: patientId,
        userId: user.id,
        providerId: 'patient-portal',
        createdAt: now,
        updatedAt: now,
      })
      .execute();
  await db
    .updateTable('Patient')
    .set({ accountId: id })
    .where('id', '=', patientId)
    .execute();

  return id;
}

export function buildPortalSessionCookie(token: string, portalOrigin: string) {
  const secure = portalOrigin.startsWith('https:') ? '; Secure' : '';

  return `apxdenta_portal=${token}; Path=/trpc; HttpOnly; SameSite=Lax; Max-Age=${token ? lifetime : 0}${secure}`;
}

async function setSession(ctx: TrpcContextSession, token: string) {
  const { env } = await import('@/env');
  ctx.resHeaders?.append(
    'Set-Cookie',
    buildPortalSessionCookie(token, env.PUBLIC_PATIENT_PORTAL_URL),
  );
  ctx.resHeaders?.set('Cache-Control', 'private, no-store');
}

export async function verify(
  ctx: TrpcContextSession,
  email: string,
  code: string,
) {
  const token = randomBytes(32).toString('hex');
  const hash = await codeDigest(email, code);

  const ok = await ctx.db.transaction().execute(async (db) => {
    const row = await activeAccess(db)
      .where('a.email', '=', email)
      .where('a.sentAt', '>', new Date(Date.now() - 10 * minute))
      .where('a.attempts', '<', 5)
      .where('a.codeDigest', 'is not', null)
      .select([
        'a.codeDigest',
        'a.accountId',
        'a.patientId',
        'p.firstName',
        'p.lastName',
        'p.accountId as current',
      ])
      .forUpdate()
      .executeTakeFirst();

    if (!row || row.accountId !== row.current) return false;

    const update = db
      .updateTable('PortalAccess')
      .where('patientId', '=', row.patientId);

    if (hash !== row.codeDigest) {
      await update.set({ attempts: sql`attempts+1` }).execute();

      return false;
    }

    const accountId =
      row.accountId ??
      (await linkAccount(
        db,
        email,
        row.patientId,
        row.firstName + ' ' + row.lastName,
      ));

    await update
      .set({
        codeDigest: null,
        accountId,
        sessionDigest: digest(token),
        expiresAt: new Date(Date.now() + lifetime * 1000),
      })
      .execute();

    return true;
  });

  if (!ok)
    throw errors.unauthorized(
      'Invalid or expired code. Request a new code and try again.',
    );
  await setSession(ctx, token);
}

export async function signOut(ctx: TrpcContextSession) {
  if (ctx.portalToken)
    await ctx.db
      .updateTable('PortalAccess')
      .set({ sessionDigest: null, expiresAt: null })
      .where('sessionDigest', '=', digest(ctx.portalToken))
      .execute();
  await setSession(ctx, '');
}
