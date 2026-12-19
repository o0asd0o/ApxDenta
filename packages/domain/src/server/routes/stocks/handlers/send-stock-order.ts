import * as errors from '@/server/common/errors';
import mailer from '@/server/common/lib/mailer';
import type { HandlerType } from '@/server/types';
import {
  calculateStockOrderLineTotal,
  calculateStockOrderTotals,
  createStockOrderPdf,
  formatStockCurrency,
  formatStockOrderDate,
} from '@/stock-order';
import { type SendStockOrder, sendStockOrderSchema } from '@repo/schemas';
import { updateStockOrderStatus } from './db-operations/commands/update-stock-order-status.command';
import { getStockOrder } from './db-operations/queries/get-stock-order.query';

export const inputSchema = sendStockOrderSchema;

export const handler = async ({ ctx, input }: HandlerType<SendStockOrder>) => {
  const { organizationId } = ctx;
  if (!organizationId) throw errors.forbidden();

  // Serialize confirmations and cancellations. A resend must explicitly
  // acknowledge the previous sentAt, even when two tabs opened the same order.
  return ctx.db.transaction().execute(async (trx) => {
    const order = await getStockOrder(trx, {
      id: input.id,
      organizationId,
      forUpdate: true,
    });
    if (!order) throw errors.notFound('StockOrder', { id: input.id });
    if (order.status === 'CANCELLED') {
      throw errors.badRequest(
        'orderCancelled',
        'Cancelled orders cannot be emailed.',
      );
    }
    const previousSend = order.sentAt?.toISOString() ?? null;
    if (previousSend !== input.expectedSentAt) {
      throw errors.badRequest(
        'orderAlreadySent',
        'This order was already sent. Refresh before sending another copy.',
      );
    }

    const recipient = order.vendor?.email?.trim();
    if (!recipient || recipient !== input.expectedEmail) {
      throw errors.badRequest(
        'vendorEmailChanged',
        'Check the vendor email and refresh the order before sending.',
      );
    }

    const clinic = await trx
      .selectFrom('organization')
      .select('name')
      .where('id', '=', organizationId)
      .executeTakeFirstOrThrow();
    const pdf = await createStockOrderPdf(order, input.timeZone);
    const total = formatStockCurrency(
      calculateStockOrderTotals(order.items).subtotal,
    );
    await mailer.sendPdf({
      to: recipient,
      subject: `Stock order ${order.orderNumber}`,
      text: [
        `Hello ${order.vendor?.contactPerson || order.vendor?.name},`,
        '',
        `Please find stock order ${order.orderNumber} from ${clinic.name} attached as a PDF.`,
        formatStockOrderDate(order.createdAt, input.timeZone),
        '',
        ...order.items.map(
          (item) =>
            `${item.stockName} (${item.sku}) — ${[item.quantity, item.unit].filter(Boolean).join(' ')} × ${formatStockCurrency(item.unitCost)} = ${formatStockCurrency(calculateStockOrderLineTotal(item))}`,
        ),
        '',
        `Total ${total}`,
        order.note,
      ]
        .join('\n')
        .trim(),
      filename: `${order.orderNumber}.pdf`,
      content: await pdf.getBase64(),
      idempotencyKey: `stock-order/${order.id}/${previousSend ?? 'first'}`,
    });

    const updated = await updateStockOrderStatus(trx, {
      id: order.id,
      organizationId,
      patch: { status: 'SENT', sentAt: new Date() },
    });
    if (!updated)
      throw errors.serverError('Unable to update the order status.');
    return { status: 'SUCCESS' as const, data: updated };
  });
};
