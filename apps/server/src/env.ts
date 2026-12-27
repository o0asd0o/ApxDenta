import { parseServerEnv } from './env-schema';

export { parseServerEnv, serverEnvSchema } from './env-schema';

export const env = parseServerEnv(process.env);
