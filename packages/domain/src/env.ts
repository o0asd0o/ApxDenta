import { parseDomainEnv } from './env-schema';

export { CLIENT_ENV_PREFIX, envSchema, parseDomainEnv } from './env-schema';

export const env = parseDomainEnv(process.env);
