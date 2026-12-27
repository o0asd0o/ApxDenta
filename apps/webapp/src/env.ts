import * as v from 'valibot';

export const envSchema = v.object({
  VITE_PUBLIC_PATIENT_PORTAL_URL: v.pipe(v.string(), v.url()),
  VITE_PUBLIC_WEB_URL: v.pipe(v.string(), v.url()),
  VITE_PUBLIC_SERVER_URL: v.pipe(v.string(), v.url()),
  VITE_GOOGLE_MAPS_API_KEY: v.string(),
});
