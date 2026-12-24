import { createDb } from './client';
import { DEFAULT_DEMO_ACCOUNT, runSeed } from './seed/index';

const main = async () => {
  const databaseUrl = process.env.SERVER_POSTGRES_URL;

  if (!databaseUrl) {
    throw new Error(
      'Missing SERVER_POSTGRES_URL environment variable for database seeding.',
    );
  }

  const db = createDb({ databaseUrl });

  try {
    const startedAt = new Date();
    const summary = await runSeed(db, { startedAt });

    console.log(
      `[seed] Completed at ${summary.startedAt.toISOString()} for ${DEFAULT_DEMO_ACCOUNT.email} (org: ${summary.demoAccount.organizationId})`,
    );
    console.table(summary.counts);
  } finally {
    await db.destroy();
  }
};

main().catch((error: Error) => {
  console.error('[seed] Failed:', error);
  process.exitCode = 1;
});
