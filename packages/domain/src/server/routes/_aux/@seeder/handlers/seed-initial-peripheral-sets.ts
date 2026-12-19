import type { HandlerType } from '@/server/types';
import { faker } from '@faker-js/faker';
import { z } from 'zod';
import { peripheralSets as peripheralSetFixtures } from '@/db/seeder-fixtures/peripheral-sets';

const inputSchema = z.object({});

type Params = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ ctx }: Params) => {
  const createdPeripheralSetIds: string[] = [];
  const createdPeripheralIds: string[] = [];

  // Get-or-create a vendor for the org. Peripherals require a vendorId.
  let vendor = await ctx.db
    .selectFrom('Vendor')
    .select('id')
    .where('Vendor.organizationId', '=', ctx.organizationId)
    .executeTakeFirst();

  if (!vendor) {
    vendor = await ctx.db
      .insertInto('Vendor')
      .values({
        name: 'Default Dental Supplier',
        shortName: 'DDS',
        contactPerson: faker.person.fullName(),
        contactNumber: `+639${faker.string.numeric(9)}`,
        email: faker.internet.email().toLowerCase(),
        address: faker.location.streetAddress(true),
        organizationId: ctx.organizationId,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning('id')
      .executeTakeFirstOrThrow();
  }

  // Get-or-create a staff member for the org. Peripherals require a staffId
  // (the person who procured them). Prefer an active doctor if one exists.
  let staff = await ctx.db
    .selectFrom('Staff')
    .select('id')
    .where('Staff.organizationId', '=', ctx.organizationId)
    .where('Staff.type', '=', 'DOCTOR')
    .where('Staff.status', '=', 'ACTIVE')
    .where('Staff.isArchived', '=', false)
    .executeTakeFirst();

  if (!staff) {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    staff = await ctx.db
      .insertInto('Staff')
      .values({
        type: 'DOCTOR',
        firstName,
        lastName,
        email: faker.internet.email({ firstName, lastName }).toLowerCase(),
        contactNumber: `+639${faker.string.numeric(9)}`,
        address: faker.location.streetAddress(true),
        position: 'General Dentist',
        employmentType: 'FULL_TIME',
        status: 'ACTIVE',
        organizationId: ctx.organizationId,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning('id')
      .executeTakeFirstOrThrow();
  }

  for (const fixture of peripheralSetFixtures) {
    // Each set gets its own Room (peripherals require a roomId).
    const room = await ctx.db
      .insertInto('Room')
      .values({
        name: fixture.name,
        description: fixture.description,
      })
      .returning('id')
      .executeTakeFirstOrThrow();

    const peripheralSet = await ctx.db
      .insertInto('PeripheralSet')
      .values({
        name: fixture.name,
        description: fixture.description,
        isActive: true,
        organizationId: ctx.organizationId,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning('id')
      .executeTakeFirstOrThrow();

    createdPeripheralSetIds.push(peripheralSet.id);

    for (const peripheral of fixture.peripherals) {
      const purchaseDate = faker.date.past({ years: 2 });
      const sku = `SKU-${faker.string.alphanumeric(10).toUpperCase()}`;
      const createdPeripheral = await ctx.db
        .insertInto('Peripheral')
        .values({
          name: peripheral.name,
          weight: faker.number.float({ min: 0.5, max: 50, fractionDigits: 2 }),
          category: peripheral.category,
          barcode: faker.string.alphanumeric(12),
          purchaseDate,
          invoiceNumber: `INV-${faker.string.alphanumeric(8).toUpperCase()}`,
          price: faker.number.float({
            min: 1000,
            max: 100000,
            fractionDigits: 2,
          }),
          quantity: 1,
          vendorId: vendor.id,
          sku,
          roomId: room.id,
          staffId: staff.id,
          organizationId: ctx.organizationId,
          isActive: true,
          createdAt: purchaseDate,
          updatedAt: new Date(),
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      // Aggregate Peripheral.peripheralSetId was removed; assignment is
      // owned by PeripheralUnit. Seed a single active unit assigned to
      // the matching set so the dev environment still has a complete
      // peripheral-set -> unit graph for the reservation add flow.
      await ctx.db
        .insertInto('PeripheralUnit')
        .values({
          organizationId: ctx.organizationId,
          peripheralId: createdPeripheral.id,
          peripheralSetId: peripheralSet.id,
          identifier: `${sku}-1`,
          isActive: true,
          lifecycleStatus: 'ACTIVE',
          createdAt: purchaseDate,
          updatedAt: new Date(),
        })
        .execute();

      createdPeripheralIds.push(createdPeripheral.id);
    }
  }

  // Link every seeded peripheral set to every active treatment in the
  // organization so the reservation/reschedule backend validation
  // (`getCompatiblePeripheralSet` inner-joins `_TreatmentPeripheralSets`)
  // passes. The seeder is a dev convenience; per `seams.md` the admin
  // path for fine-grained compatibility is out of scope here.
  const activeTreatments = await ctx.db
    .selectFrom('Treatment')
    .select('id')
    .where('Treatment.organizationId', '=', ctx.organizationId)
    .where('Treatment.isArchived', '=', false)
    .where('Treatment.status', '!=', 'INACTIVE')
    .execute();

  if (activeTreatments.length > 0) {
    const compatibilityRows = createdPeripheralSetIds.flatMap(
      (peripheralSetId) =>
        activeTreatments.map((treatment) => ({
          A: peripheralSetId,
          B: treatment.id,
        })),
    );

    await ctx.db
      .insertInto('_TreatmentPeripheralSets')
      .values(compatibilityRows)
      .execute();
  }

  return {
    status: 'SUCCESS' as const,
    message: `Successfully seeded ${createdPeripheralSetIds.length} peripheral sets with ${createdPeripheralIds.length} peripheral(s)${
      activeTreatments.length > 0
        ? `, linked to ${activeTreatments.length} treatment(s)`
        : ''
    }`,
    data: {
      peripheralSets: {
        createdIds: createdPeripheralSetIds,
        count: createdPeripheralSetIds.length,
      },
      peripherals: {
        createdIds: createdPeripheralIds,
        count: createdPeripheralIds.length,
      },
    },
  };
};

export { inputSchema, handler };
