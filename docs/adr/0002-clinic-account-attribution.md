# Attribute clinic account activity to the signed-in user

Organization owners can have membership without a Staff record. New Clinic Accounts and Account Transfers record the authenticated user and retain a Staff link when available. Existing staff-only history remains valid. This avoids creating fictitious staff for owners or assigning financial activity to an unrelated employee.

**Affects**: `packages/domain/src/db/prisma/schema.prisma`, `packages/domain/src/server/routes/assets/**`
