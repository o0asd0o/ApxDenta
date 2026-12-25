ALTER TYPE "ExpenseCategory" RENAME TO "ExpenseCategory_old";

CREATE TYPE "RecurringExpenseFrequency" AS ENUM (
  'WEEKLY',
  'MONTHLY',
  'QUARTERLY',
  'YEARLY'
);

CREATE TYPE "RecurringExpenseStatus" AS ENUM (
  'ACTIVE',
  'PAUSED',
  'COMPLETED'
);

CREATE TYPE "RecurringExpenseAmountMode" AS ENUM (
  'FIXED',
  'VARIABLE'
);

CREATE TABLE "ExpenseCategory" (
  "id" TEXT NOT NULL DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL,
  "normalizedName" TEXT NOT NULL,
  "slug" TEXT,
  "color" TEXT NOT NULL,
  "organizationId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "ExpenseCategory_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "uniq_expense_category_org_normalized"
  ON "ExpenseCategory"("organizationId", "normalizedName");
CREATE UNIQUE INDEX "uniq_expense_category_org_slug"
  ON "ExpenseCategory"("organizationId", "slug");
CREATE INDEX "idx_expense_category_org_name"
  ON "ExpenseCategory"("organizationId", "name");

ALTER TABLE "ExpenseCategory"
  ADD CONSTRAINT "ExpenseCategory_organizationId_fkey"
    FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "ExpenseCategory" (
  "name",
  "normalizedName",
  "slug",
  "color",
  "organizationId"
)
SELECT
  defaults."name",
  defaults."normalizedName",
  defaults."slug",
  defaults."color",
  org."id"
FROM "organization" org
CROSS JOIN (
  VALUES
    ('Rent & Lease', 'rent & lease', 'RENT', '#0ea5e9'),
    ('Lab Fees', 'lab fees', 'LAB_FEES', '#ef4444'),
    ('Utilities', 'utilities', 'UTILITIES', '#8b5cf6'),
    ('Maintenance', 'maintenance', 'MAINTENANCE', '#06b6d4'),
    ('Software', 'software', 'SOFTWARE', '#6366f1'),
    ('Marketing', 'marketing', 'MARKETING', '#f97316'),
    ('Other', 'other', 'OTHER', '#64748b')
) AS defaults("name", "normalizedName", "slug", "color")
ON CONFLICT DO NOTHING;

CREATE TABLE "RecurringExpense" (
  "id" TEXT NOT NULL DEFAULT gen_random_uuid(),
  "title" TEXT NOT NULL,
  "categoryId" TEXT NOT NULL,
  "amountMode" "RecurringExpenseAmountMode" NOT NULL DEFAULT 'FIXED',
  "amount" DECIMAL(15, 2),
  "frequency" "RecurringExpenseFrequency" NOT NULL,
  "interval" INTEGER NOT NULL DEFAULT 1,
  "anchorDay" INTEGER,
  "startDate" TIMESTAMP(3) NOT NULL,
  "endDate" TIMESTAMP(3),
  "generateDaysBefore" INTEGER NOT NULL DEFAULT 0,
  "nextDueDate" TIMESTAMP(3) NOT NULL,
  "nextGenerateDate" TIMESTAMP(3) NOT NULL,
  "lastGeneratedAt" TIMESTAMP(3),
  "status" "RecurringExpenseStatus" NOT NULL DEFAULT 'ACTIVE',
  "note" TEXT,
  "vendorId" TEXT,
  "userId" TEXT,
  "staffId" TEXT,
  "organizationId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "RecurringExpense_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "idx_recurring_expense_org_status_next_gen"
  ON "RecurringExpense"("organizationId", "status", "nextGenerateDate");
CREATE INDEX "idx_recurring_expense_status_next_gen"
  ON "RecurringExpense"("status", "nextGenerateDate");
CREATE INDEX "idx_recurring_expense_category"
  ON "RecurringExpense"("categoryId");
CREATE INDEX "idx_recurring_expense_vendor"
  ON "RecurringExpense"("vendorId");

ALTER TABLE "RecurringExpense"
  ADD CONSTRAINT "RecurringExpense_categoryId_fkey"
    FOREIGN KEY ("categoryId") REFERENCES "ExpenseCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "RecurringExpense_vendorId_fkey"
    FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT "RecurringExpense_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "RecurringExpense_staffId_fkey"
    FOREIGN KEY ("staffId") REFERENCES "Staff"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "RecurringExpense_organizationId_fkey"
    FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Expense"
  ADD COLUMN "categoryId" TEXT,
  ADD COLUMN "isAmountEstimated" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "recurringExpenseId" TEXT,
  ADD COLUMN "scheduledForDate" TIMESTAMP(3),
  ALTER COLUMN "amount" DROP NOT NULL;

UPDATE "Expense" e
SET "categoryId" = ec."id"
FROM "ExpenseCategory" ec
WHERE ec."organizationId" = e."organizationId"
  AND ec."slug" = e."category"::text;

UPDATE "Expense" e
SET "categoryId" = ec."id"
FROM "ExpenseCategory" ec
WHERE e."categoryId" IS NULL
  AND ec."organizationId" = e."organizationId"
  AND ec."slug" = 'OTHER';

ALTER TABLE "Expense"
  ALTER COLUMN "categoryId" SET NOT NULL,
  DROP COLUMN "category";

CREATE UNIQUE INDEX "uniq_expense_recurring_scheduled_date"
  ON "Expense"("recurringExpenseId", "scheduledForDate");
CREATE INDEX "idx_expense_category" ON "Expense"("categoryId");
CREATE INDEX "idx_expense_recurring_expense" ON "Expense"("recurringExpenseId");

ALTER TABLE "Expense"
  ADD CONSTRAINT "Expense_categoryId_fkey"
    FOREIGN KEY ("categoryId") REFERENCES "ExpenseCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "Expense_recurringExpenseId_fkey"
    FOREIGN KEY ("recurringExpenseId") REFERENCES "RecurringExpense"("id") ON DELETE SET NULL ON UPDATE CASCADE;

DROP TYPE "ExpenseCategory_old";
