import * as v from 'valibot';

export const envSchema = v.object({
  VITE_PUBLIC_SERVER_URL: v.pipe(v.string(), v.url()),
});
