-- CreateEnum
CREATE TYPE "PatientRequestKind" AS ENUM ('BOOK', 'MOVE', 'CANCEL');

-- CreateEnum
CREATE TYPE "PatientRequestStatus" AS ENUM ('OPEN', 'APPROVED', 'DECLINED');

-- AlterTable
ALTER TABLE "Reservation" ADD COLUMN     "confirmedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "PortalAccess" (
    "patientId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "accountId" TEXT,
    "codeDigest" TEXT,
    "sentAt" TIMESTAMP(3),
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "sessionDigest" TEXT,
    "expiresAt" TIMESTAMP(3),
    "reminders" BOOLEAN NOT NULL DEFAULT true,
    "readAt" TIMESTAMP(3),

    CONSTRAINT "PortalAccess_pkey" PRIMARY KEY ("patientId")
);

-- CreateTable
CREATE TABLE "PatientRequest" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid(),
    "patientId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "reservationId" TEXT,
    "kind" "PatientRequestKind" NOT NULL,
    "status" "PatientRequestStatus" NOT NULL DEFAULT 'OPEN',
    "treatmentId" TEXT NOT NULL,
    "staffId" TEXT NOT NULL,
    "startTime" TIMESTAMP(3) NOT NULL,
    "originalStart" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),
    "reviewedBy" TEXT,

    CONSTRAINT "PatientRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PatientIntake" (
    "reservationId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "details" JSONB NOT NULL,
    "submittedAt" TIMESTAMP(3),
    "reviewedAt" TIMESTAMP(3),
    "reviewedBy" TEXT,

    CONSTRAINT "PatientIntake_pkey" PRIMARY KEY ("reservationId")
);

-- CreateIndex
CREATE UNIQUE INDEX "PortalAccess_email_key" ON "PortalAccess"("email");

-- CreateIndex
CREATE UNIQUE INDEX "PortalAccess_sessionDigest_key" ON "PortalAccess"("sessionDigest");

-- CreateIndex
CREATE INDEX "PatientRequest_organizationId_status_idx" ON "PatientRequest"("organizationId", "status");

-- CreateIndex
CREATE INDEX "PatientRequest_patientId_idx" ON "PatientRequest"("patientId");

-- CreateIndex
CREATE INDEX "PatientIntake_organizationId_submittedAt_idx" ON "PatientIntake"("organizationId", "submittedAt");

-- AddForeignKey
ALTER TABLE "PortalAccess" ADD CONSTRAINT "PortalAccess_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientRequest" ADD CONSTRAINT "PatientRequest_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientRequest" ADD CONSTRAINT "PatientRequest_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES "Reservation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientIntake" ADD CONSTRAINT "PatientIntake_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES "Reservation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientIntake" ADD CONSTRAINT "PatientIntake_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE UNIQUE INDEX "PatientRequest_pending_change" ON "PatientRequest" ("reservationId") WHERE status = 'OPEN';
CREATE UNIQUE INDEX "PatientRequest_pending_slot" ON "PatientRequest" ("patientId","startTime") WHERE status = 'OPEN' AND kind <> 'CANCEL';
