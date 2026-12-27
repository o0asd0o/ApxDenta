import * as v from 'valibot';

const isHttpUrl = (value: string) => {
  const { protocol } = new URL(value);

  return protocol === 'http:' || protocol === 'https:';
};

const httpUrlSchema = v.pipe(
  v.string(),
  v.transform((value) => value.trim()),
  v.url(),
  v.check(isHttpUrl, 'URL must use http or https protocol.'),
);

const optionalHttpUrlSchema = v.pipe(
  v.optional(v.string()),
  v.transform((value) => {
    const trimmed = value?.trim();

    return trimmed ? trimmed : undefined;
  }),
  v.optional(httpUrlSchema),
);

export const publicUrlFields = {
  PUBLIC_WEB_URL: httpUrlSchema,
  PUBLIC_PATIENT_PORTAL_URL: optionalHttpUrlSchema,
};

const LOCAL_CLINIC_HOSTNAME = 'localhost';
const LOCAL_CLINIC_PORT = '8085';
const LOCAL_PORTAL_PORT = '8086';

const parseHttpUrl = (value: string, label: string): URL => {
  const parsed = new URL(value.trim());

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`${label} must use http or https protocol.`);
  }

  return parsed;
};

export const normalizeHttpOrigin = (value: string, label = 'URL'): string => {
  return parseHttpUrl(value, label).origin;
};

export const resolvePatientPortalOrigin = (
  publicWebUrl: string,
  publicPatientPortalUrl?: string | null,
): string => {
  const configured = publicPatientPortalUrl?.trim();

  if (configured) {
    return normalizeHttpOrigin(configured, 'PUBLIC_PATIENT_PORTAL_URL');
  }

  const webUrl = parseHttpUrl(publicWebUrl, 'PUBLIC_WEB_URL');

  if (
    webUrl.hostname === LOCAL_CLINIC_HOSTNAME &&
    webUrl.port === LOCAL_CLINIC_PORT
  ) {
    return `${webUrl.protocol}//${LOCAL_CLINIC_HOSTNAME}:${LOCAL_PORTAL_PORT}`;
  }

  return webUrl.origin;
};

export const buildPatientPortalUrl = (
  publicWebUrl: string,
  publicPatientPortalUrl?: string | null,
): string => {
  const portalOrigin = resolvePatientPortalOrigin(
    publicWebUrl,
    publicPatientPortalUrl,
  );

  return new URL('/portal', portalOrigin).href;
};
