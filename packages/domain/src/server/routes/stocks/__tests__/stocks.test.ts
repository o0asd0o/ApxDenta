import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import { type DatabaseInstance, createDb } from '@/db';
import { createStockOrderPdf } from '@/stock-order';

import { handler as cancelStockOrderHandler } from '../handlers/cancel-stock-order';
import { handler as createStockHandler } from '../handlers/create-stock';
import { handler as createStockOrderHandler } from '../handlers/create-stock-order';
import { handler as getStockHandler } from '../handlers/get-stock';
import { handler as getStockMetricsHandler } from '../handlers/get-stock-metrics';
import { handler as getStockOrderHandler } from '../handlers/get-stock-order';
import { handler as getStockVendorsHandler } from '../handlers/get-stock-vendors';
import { handler as getStocksHandler } from '../handlers/get-stocks';
import { handler as markStockOrderSentHandler } from '../handlers/mark-stock-order-sent';
import { handler as sendStockOrderHandler } from '../handlers/send-stock-order';

vi.hoisted(() => {
  process.env.SERVER_AUTH_SECRET = 'test-auth-secret';
  process.env.SERVER_GOOGLE_CLIENT_ID = 'test-google-client-id';
  process.env.SERVER_GOOGLE_CLIENT_SECRET = 'test-google-client-secret';
  process.env.SERVER_RESEND_EMAIL = 'orders@example.com';
  process.env.SERVER_RESEND_API_KEY = 're_test';
  process.env.AWS_BUCKET_REGION = 'us-east-1';
  process.env.AWS_BUCKET_NAME = 'test-bucket';
  process.env.AWS_ACCESS_KEY = 'test-access-key';
  process.env.AWS_ACCESS_KEY_SECRET = 'test-access-key-secret';
  process.env.PUBLIC_WEB_URL = 'http://localhost:3000';
});

const dbUrl = process.env.SERVER_POSTGRES_URL;

if (!dbUrl) {
  throw new Error(
    'SERVER_POSTGRES_URL is not set. Run tests with `bun run test` from packages/domain so dotenv-cli loads the database environment.',
  );
}

const RUN_ID = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
const ORG_A = `stocks-org-a-${RUN_ID}`;
const ORG_B = `stocks-org-b-${RUN_ID}`;

let db: DatabaseInstance;

const createdOrderIds: string[] = [];
const createdStockIds: string[] = [];
const createdVendorIds: string[] = [];
const createdOrgIds: string[] = [ORG_A, ORG_B];

const makeCtx = (organizationId: string) => ({
  db,
  session: null,
  organizationId,
});

const insertOrganization = async (id: string, name: string) => {
  await db
    .insertInto('organization')
    .values({
      id,
      name,
      slug: `${id}-slug`,
      slogan: `${name} slogan`,
      createdAt: new Date(),
      address: null,
      lat: null,
      long: null,
      logo: null,
      metadata: null,
    })
    .execute();
};

const insertVendor = async (organizationId: string, suffix: string) => {
  const vendor = await db
    .insertInto('Vendor')
    .values({
      name: `Vendor ${suffix}`,
      shortName: `V${suffix}`,
      contactPerson: `Person ${suffix}`,
      contactNumber: `555-${suffix.slice(-4).padStart(4, '0')}`,
      email: `vendor-${suffix}@example.com`,
      address: `${suffix} Main St`,
      lat: null,
      long: null,
      organizationId,
    })
    .returningAll()
    .executeTakeFirstOrThrow();

  createdVendorIds.push(vendor.id);

  return vendor;
};

beforeAll(async () => {
  db = createDb({ databaseUrl: dbUrl as string });
  await insertOrganization(ORG_A, 'Stocks Org A');
  await insertOrganization(ORG_B, 'Stocks Org B');
});

afterAll(async () => {
  if (createdOrderIds.length > 0) {
    await db
      .deleteFrom('StockOrder')
      .where('StockOrder.id', 'in', createdOrderIds)
      .execute();
  }

  if (createdStockIds.length > 0 || createdVendorIds.length > 0) {
    const vendorStockRows = await db
      .selectFrom('_VendorStock')
      .selectAll()
      .execute();

    const relationRows = vendorStockRows.filter(
      (row) =>
        createdStockIds.includes(row.A) || createdVendorIds.includes(row.B),
    );

    if (relationRows.length > 0) {
      await db
        .deleteFrom('_VendorStock')
        .where(
          '_VendorStock.A',
          'in',
          relationRows.map((row) => row.A),
        )
        .where(
          '_VendorStock.B',
          'in',
          relationRows.map((row) => row.B),
        )
        .execute();
    }
  }

  if (createdStockIds.length > 0) {
    await db
      .deleteFrom('Stock')
      .where('Stock.id', 'in', createdStockIds)
      .execute();
  }

  if (createdVendorIds.length > 0) {
    await db
      .deleteFrom('Vendor')
      .where('Vendor.id', 'in', createdVendorIds)
      .execute();
  }

  if (createdOrgIds.length > 0) {
    await db
      .deleteFrom('organization')
      .where('organization.id', 'in', createdOrgIds)
      .execute();
  }

  await db.destroy();
});

describe('stocks handlers', () => {
  it('supports list filtering, search, sorting, pagination, and metrics', async () => {
    const ctx = makeCtx(ORG_A);
    const vendor = await insertVendor(ORG_A, `list-${RUN_ID}`);

    const alpha = await createStockHandler({
      ctx,
      input: {
        name: `Alpha Stock ${RUN_ID}`,
        category: 'ANTIBIOTIC',
        sku: `SKU-ALPHA-${RUN_ID}`,
        quantity: 5,
        status: 'LOW_STOCK',
        unit: 'box',
        unitPrice: 12,
        vendorIds: [vendor.id],
        fileId: null,
      },
    });

    const beta = await createStockHandler({
      ctx,
      input: {
        name: `Beta Stock ${RUN_ID}`,
        category: 'VITAMIN',
        sku: `SKU-BETA-${RUN_ID}`,
        quantity: 30,
        status: 'IN_STOCK',
        unit: 'bottle',
        unitPrice: 8,
        vendorIds: [vendor.id],
        fileId: null,
      },
    });

    const gamma = await createStockHandler({
      ctx,
      input: {
        name: `Gamma Stock ${RUN_ID}`,
        category: 'VITAMIN',
        sku: `SKU-GAMMA-${RUN_ID}`,
        quantity: 0 + 1,
        status: 'OUT_OF_STOCK',
        unit: 'pack',
        unitPrice: 4,
        vendorIds: [],
        fileId: null,
      },
    });

    createdStockIds.push(alpha.data.id, beta.data.id, gamma.data.id);

    const filtered = await getStocksHandler({
      ctx,
      input: {
        search: `stock ${RUN_ID}`,
        categoryIn: ['VITAMIN'],
        statusIn: ['IN_STOCK', 'OUT_OF_STOCK'],
        vendorId: vendor.id,
        page: 1,
        perPage: 1,
        orderBy: { field: 'quantity', direction: 'desc' },
        excludeTotalCount: false,
      },
    });

    expect(filtered.data).toHaveLength(1);
    expect(filtered.data[0]?.id).toBe(beta.data.id);
    expect(filtered.hasNextPage).toBe(false);
    expect(filtered.data[0]?.vendors[0]?.name).toBe(vendor.name);
    expect(filtered.count).toBe(1);

    const byValue = await getStocksHandler({
      ctx,
      input: {
        search: 'vitamin',
        page: 1,
        perPage: 1,
        orderBy: { field: 'assetValue', direction: 'desc' },
        excludeTotalCount: false,
      },
    });

    expect(byValue.data[0]?.id).toBe(beta.data.id);
    expect(byValue.count).toBe(2);
    expect(byValue.hasNextPage).toBe(true);

    const byVendor = await getStocksHandler({
      ctx,
      input: {
        search: 'vitamin',
        page: 1,
        perPage: 1,
        orderBy: { field: 'vendor', direction: 'asc' },
        excludeTotalCount: false,
      },
    });

    expect(byVendor.data[0]?.id).toBe(beta.data.id);

    const pageTwo = await getStocksHandler({
      ctx,
      input: {
        search: `stock ${RUN_ID}`,
        categoryIn: ['VITAMIN'],
        statusIn: ['IN_STOCK', 'OUT_OF_STOCK'],
        page: 2,
        perPage: 1,
        orderBy: { field: 'quantity', direction: 'desc' },
        excludeTotalCount: true,
      },
    });

    expect(pageTwo.data).toHaveLength(1);
    expect(pageTwo.data[0]?.id).toBe(gamma.data.id);

    const metrics = await getStockMetricsHandler({ ctx, input: {} });
    expect(metrics.data.totalStocks).toBeGreaterThanOrEqual(3);
    expect(metrics.data.lowStockCount).toBeGreaterThanOrEqual(1);
    expect(metrics.data.inStockCount).toBeGreaterThanOrEqual(1);
    expect(metrics.data.outOfStockCount).toBeGreaterThanOrEqual(1);
  });

  it('creates stock with vendor relations and rejects duplicate SKU', async () => {
    const ctx = makeCtx(ORG_A);
    const vendor = await insertVendor(ORG_A, `create-${RUN_ID}`);

    const created = await createStockHandler({
      ctx,
      input: {
        name: `Created Stock ${RUN_ID}`,
        category: 'ANTISEPTIC',
        sku: `SKU-CREATE-${RUN_ID}`,
        quantity: 11,
        status: 'IN_STOCK',
        unit: 'tube',
        unitPrice: 17.5,
        vendorIds: [vendor.id],
        fileId: null,
      },
    });

    createdStockIds.push(created.data.id);
    expect(
      created.data.vendors.map((item: { id: string }) => item.id),
    ).toContain(vendor.id);

    await expect(
      createStockHandler({
        ctx,
        input: {
          name: `Duplicate Stock ${RUN_ID}`,
          category: 'ANTISEPTIC',
          sku: `SKU-CREATE-${RUN_ID}`,
          quantity: 7,
          status: 'IN_STOCK',
          unit: 'tube',
          unitPrice: 17.5,
          vendorIds: [vendor.id],
          fileId: null,
        },
      }),
    ).rejects.toMatchObject({ code: 'CONFLICT' });
  });

  it('creates, reads, sends, and cancels stock orders without changing stock quantity', async () => {
    const ctx = makeCtx(ORG_A);
    const vendor = await insertVendor(ORG_A, `order-${RUN_ID}`);

    const createdStock = await createStockHandler({
      ctx,
      input: {
        name: `Order Stock ${RUN_ID}`,
        category: 'ANALGESIC',
        sku: `SKU-ORDER-${RUN_ID}`,
        quantity: 25,
        status: 'IN_STOCK',
        unit: 'box',
        unitPrice: 22,
        vendorIds: [vendor.id],
        fileId: null,
      },
    });

    createdStockIds.push(createdStock.data.id);

    const beforeSend = await getStockHandler({
      ctx,
      input: { id: createdStock.data.id },
    });

    expect(beforeSend.data.quantity).toBe(25);

    const createdOrder = await createStockOrderHandler({
      ctx,
      input: {
        vendorId: vendor.id,
        note: 'Urgent restock',
        items: [
          {
            stockId: createdStock.data.id,
            stockName: 'Snapshot Name',
            sku: 'SNAPSHOT-SKU',
            category: 'ANALGESIC',
            unit: 'case',
            quantity: 5,
            unitCost: 19,
          },
        ],
      },
    });

    createdOrderIds.push(createdOrder.data.id);
    expect(createdOrder.data.orderNumber).toMatch(/^STK-\d{8}-[0-9A-F]{8}$/);
    expect(createdOrder.data.status).toBe('REVIEWED');
    expect(createdOrder.data.reviewedAt).toBeTruthy();
    expect(createdOrder.data.items[0]).toMatchObject({
      stockId: createdStock.data.id,
      stockName: 'Snapshot Name',
      sku: 'SNAPSHOT-SKU',
      unit: 'case',
      quantity: 5,
      unitCost: 19,
    });

    const fetchedOrder = await getStockOrderHandler({
      ctx,
      input: { id: createdOrder.data.id },
    });

    expect(fetchedOrder.data.vendor?.id).toBe(vendor.id);
    expect(fetchedOrder.data.items).toHaveLength(1);

    const sent = await markStockOrderSentHandler({
      ctx,
      input: { id: createdOrder.data.id, status: 'SENT' },
    });

    expect(sent.data.status).toBe('SENT');
    expect(sent.data.sentAt).toBeTruthy();

    const afterSend = await getStockHandler({
      ctx,
      input: { id: createdStock.data.id },
    });

    expect(afterSend.data.quantity).toBe(25);

    const cancelled = await cancelStockOrderHandler({
      ctx,
      input: { id: createdOrder.data.id, status: 'CANCELLED' },
    });

    expect(cancelled.data.status).toBe('CANCELLED');
    expect(cancelled.data.cancelledAt).toBeTruthy();

    const afterCancel = await getStockHandler({
      ctx,
      input: { id: createdStock.data.id },
    });

    expect(afterCancel.data.quantity).toBe(25);
  });

  it('resolves preferredVendorId from highest non-cancelled order count for a stock', async () => {
    const ctx = makeCtx(ORG_A);
    const vendorAlpha = await insertVendor(ORG_A, `pref-a-${RUN_ID}`);
    const vendorBeta = await insertVendor(ORG_A, `pref-b-${RUN_ID}`);

    const stock = await createStockHandler({
      ctx,
      input: {
        name: `Preferred Vendor Stock ${RUN_ID}`,
        category: 'ANALGESIC',
        sku: `SKU-PREF-${RUN_ID}`,
        quantity: 3,
        status: 'LOW_STOCK',
        unit: 'box',
        unitPrice: 15,
        vendorIds: [vendorAlpha.id, vendorBeta.id],
        fileId: null,
      },
    });

    createdStockIds.push(stock.data.id);

    const beforeOrders = await getStockHandler({
      ctx,
      input: { id: stock.data.id },
    });

    expect(beforeOrders.data.preferredVendorId).toBeNull();

    const makeOrderForVendor = async (vendorId: string) => {
      const order = await createStockOrderHandler({
        ctx,
        input: {
          vendorId,
          items: [
            {
              stockId: stock.data.id,
              stockName: stock.data.name,
              sku: stock.data.sku,
              category: stock.data.category,
              unit: stock.data.unit ?? undefined,
              quantity: 2,
              unitCost: stock.data.unitPrice,
            },
          ],
        },
      });

      createdOrderIds.push(order.data.id);

      return order.data;
    };

    await makeOrderForVendor(vendorAlpha.id);
    const betaOrderOne = await makeOrderForVendor(vendorBeta.id);
    const betaOrderTwo = await makeOrderForVendor(vendorBeta.id);

    const withBetaHighest = await getStockHandler({
      ctx,
      input: { id: stock.data.id },
    });

    expect(withBetaHighest.data.preferredVendorId).toBe(vendorBeta.id);

    await cancelStockOrderHandler({
      ctx,
      input: { id: betaOrderOne.id, status: 'CANCELLED' },
    });
    await cancelStockOrderHandler({
      ctx,
      input: { id: betaOrderTwo.id, status: 'CANCELLED' },
    });

    const afterBetaCancelled = await getStockHandler({
      ctx,
      input: { id: stock.data.id },
    });

    expect(afterBetaCancelled.data.preferredVendorId).toBe(vendorAlpha.id);
  });

  it('emails the downloadable PDF only to the confirmed vendor and records provider acceptance once', async () => {
    const ctx = makeCtx(ORG_A);
    const vendor = await insertVendor(ORG_A, `mail-${RUN_ID}`);

    const { data: order } = await createStockOrderHandler({
      ctx,
      input: {
        vendorId: vendor.id,
        note: 'Deliver on Monday',
        items: [
          {
            stockName: 'Dental gel',
            sku: 'GEL-001',
            category: 'ANTISEPTIC',
            unit: 'box',
            quantity: 2,
            unitCost: 19.5,
          },
        ],
      },
    });

    createdOrderIds.push(order.id);

    const input = {
      id: order.id,
      expectedEmail: vendor.email,
      expectedSentAt: null,
      timeZone: 'Asia/Manila',
    };

    const provider = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async () => Response.json({ id: 'accepted' }))
      .mockResolvedValueOnce(
        Response.json({ message: 'Rejected' }, { status: 422 }),
      );

    try {
      await expect(
        sendStockOrderHandler({ ctx: makeCtx(ORG_B), input }),
      ).rejects.toMatchObject({ code: 'NOT_FOUND' });
      await expect(
        sendStockOrderHandler({
          ctx,
          input: { ...input, expectedEmail: 'other@example.com' },
        }),
      ).rejects.toThrow(/vendor email/);
      expect(provider).not.toHaveBeenCalled();

      await expect(sendStockOrderHandler({ ctx, input })).rejects.toMatchObject(
        { code: 'INTERNAL_SERVER_ERROR' },
      );

      const unchanged = await getStockOrderHandler({
        ctx,
        input: { id: order.id },
      });

      expect(unchanged.data).toMatchObject({
        status: 'REVIEWED',
        sentAt: null,
      });

      const attempts = await Promise.allSettled([
        sendStockOrderHandler({ ctx, input }),
        sendStockOrderHandler({ ctx, input }),
      ]);

      expect(
        attempts.filter((attempt) => attempt.status === 'fulfilled'),
      ).toHaveLength(1);
      expect(provider).toHaveBeenCalledTimes(2);
      const request = provider.mock.calls[1]?.[1];
      const mail = JSON.parse(String(request?.body));
      expect(mail.to).toBe(vendor.email);
      expect(mail.text).toContain('Total ₱39.00');
      expect(mail.attachments).toHaveLength(1);
      const attachment = mail.attachments[0];
      expect(attachment.filename).toBe(`${order.orderNumber}.pdf`);
      expect(
        Buffer.from(attachment.content, 'base64').subarray(0, 5).toString(),
      ).toBe('%PDF-');
      const download = await createStockOrderPdf(order, input.timeZone);
      expect(attachment.content === (await download.getBase64())).toBe(true);

      const key = (index: number) =>
        new Headers(provider.mock.calls[index]?.[1]?.headers).get(
          'Idempotency-Key',
        );

      expect(key(1)).toBeTruthy();
      expect(key(1)).toEqual(key(0));

      const sent = await getStockOrderHandler({ ctx, input: { id: order.id } });
      expect(sent.data.status).toBe('SENT');

      const resend = {
        ...input,
        expectedSentAt: sent.data.sentAt?.toISOString() ?? null,
      };

      await sendStockOrderHandler({ ctx, input: resend });
      expect(key(2)).not.toEqual(key(1));
      await cancelStockOrderHandler({
        ctx,
        input: { id: order.id, status: 'CANCELLED' },
      });
      await expect(
        sendStockOrderHandler({ ctx, input: resend }),
      ).rejects.toThrow(/Cancelled/);
      expect(provider).toHaveBeenCalledTimes(3);
    } finally {
      provider.mockRestore();
    }
  });

  it('enforces cross-organization vendor, stock, and order isolation', async () => {
    const ctxA = makeCtx(ORG_A);
    const ctxB = makeCtx(ORG_B);
    const vendorA = await insertVendor(ORG_A, `iso-a-${RUN_ID}`);
    const vendorB = await insertVendor(ORG_B, `iso-b-${RUN_ID}`);

    const stockA = await createStockHandler({
      ctx: ctxA,
      input: {
        name: `Iso Stock ${RUN_ID}`,
        category: 'ANTIHISTAMINE',
        sku: `SKU-ISO-${RUN_ID}`,
        quantity: 9,
        status: 'IN_STOCK',
        unit: 'box',
        unitPrice: 13,
        vendorIds: [vendorA.id],
        fileId: null,
      },
    });

    createdStockIds.push(stockA.data.id);

    const orderA = await createStockOrderHandler({
      ctx: ctxA,
      input: {
        vendorId: vendorA.id,
        items: [
          {
            stockId: stockA.data.id,
            stockName: stockA.data.name,
            sku: stockA.data.sku,
            category: stockA.data.category,
            unit: stockA.data.unit ?? undefined,
            quantity: 2,
            unitCost: stockA.data.unitPrice,
          },
        ],
      },
    });

    createdOrderIds.push(orderA.data.id);

    const vendorList = await getStockVendorsHandler({
      ctx: ctxA,
      input: {},
    });

    expect(vendorList.data.map((item: { id: string }) => item.id)).toContain(
      vendorA.id,
    );
    expect(
      vendorList.data.map((item: { id: string }) => item.id),
    ).not.toContain(vendorB.id);

    await expect(
      getStockHandler({ ctx: ctxB, input: { id: stockA.data.id } }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });
    await expect(
      getStockOrderHandler({ ctx: ctxB, input: { id: orderA.data.id } }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });
    await expect(
      createStockHandler({
        ctx: ctxA,
        input: {
          name: `Wrong Vendor Stock ${RUN_ID}`,
          category: 'ANTIHISTAMINE',
          sku: `SKU-WRONG-VENDOR-${RUN_ID}`,
          quantity: 3,
          status: 'LOW_STOCK',
          unit: 'box',
          unitPrice: 7,
          vendorIds: [vendorB.id],
          fileId: null,
        },
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
    await expect(
      createStockOrderHandler({
        ctx: ctxA,
        input: {
          vendorId: vendorB.id,
          items: [
            {
              stockId: stockA.data.id,
              stockName: stockA.data.name,
              sku: stockA.data.sku,
              category: stockA.data.category,
              unit: stockA.data.unit ?? undefined,
              quantity: 1,
              unitCost: stockA.data.unitPrice,
            },
          ],
        },
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });
});
