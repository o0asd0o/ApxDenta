import { DEFAULT_CASH_PRESETS, PAYMENT_METHOD_CURRENCY } from '@repo/schemas';
import { sql } from 'kysely';

import type { PaymentMethodAccess } from '../queries/get-access.query';

export async function ensureCashPaymentMethod(access: PaymentMethodAccess) {
  const { db, organizationId, userId, staffId } = access;
  const presetsJson = JSON.stringify([...DEFAULT_CASH_PRESETS]);

  await sql`
    INSERT INTO "PaymentMethod" (
      "organizationId",
      "kind",
      "name",
      "isActive",
      "currency",
      "cashPresets",
      "userId",
      "staffId"
    )
    VALUES (
      ${organizationId},
      'CASH'::"PaymentMethodKind",
      'Cash',
      true,
      ${PAYMENT_METHOD_CURRENCY},
      ${presetsJson}::jsonb,
      ${userId},
      ${staffId}
    )
    ON CONFLICT ("organizationId") WHERE "kind" = 'CASH' DO NOTHING
  `.execute(db);
}
