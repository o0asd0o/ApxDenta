import * as v from 'valibot';

const DEFAULT_SERVER_PORT = 3035;
const DEFAULT_SERVER_HOST = '0.0.0.0';

const createPortSchema = ({ defaultPort }: { defaultPort: number }) =>
  v.pipe(
    v.optional(v.string(), `${defaultPort}`),
    v.transform((s) => Number.parseInt(s, 10)),
    v.number(),
    v.minValue(0),
    v.maxValue(65535),
  );

const envSchema = v.object({
  SERVER_PORT: createPortSchema({ defaultPort: DEFAULT_SERVER_PORT }),
  SERVER_HOST: v.pipe(
    v.optional(v.string(), DEFAULT_SERVER_HOST),
    v.minLength(1),
  ),
  SERVER_AUTH_SECRET: v.pipe(v.string(), v.minLength(1)),
  SERVER_POSTGRES_URL: v.string(),

  SERVER_GOOGLE_CLIENT_ID: v.string(),
  SERVER_GOOGLE_CLIENT_SECRET: v.string(),

  SERVER_RESEND_EMAIL: v.pipe(v.string(), v.email()),
  SERVER_RESEND_API_KEY: v.string(),

  PUBLIC_WEB_URL: v.pipe(v.string(), v.url()),
  CRON_SECRET: v.optional(v.pipe(v.string(), v.minLength(1))),
});

export const env = v.parse(envSchema, process.env);
