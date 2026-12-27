import {
  normalizeHttpOrigin,
  resolvePatientPortalOrigin,
} from '@repo/domain/lib';
import { cors } from 'hono/cors';

export const resolveCorsOrigins = ({
  publicWebUrl,
  publicPatientPortalUrl,
}: {
  publicWebUrl: string;
  publicPatientPortalUrl?: string | null;
}) => {
  const clinicOrigin = normalizeHttpOrigin(publicWebUrl, 'PUBLIC_WEB_URL');

  const portalOrigin = resolvePatientPortalOrigin(
    publicWebUrl,
    publicPatientPortalUrl,
  );

  const trpcOrigins =
    portalOrigin === clinicOrigin
      ? [clinicOrigin]
      : [clinicOrigin, portalOrigin];

  return {
    authOrigins: [clinicOrigin],
    trpcOrigins,
  };
};

export const createAuthCors = (origins: string[]) =>
  cors({
    origin: origins,
    credentials: true,
    allowHeaders: ['Content-Type', 'Authorization'],
    allowMethods: ['POST', 'GET', 'OPTIONS'],
    exposeHeaders: ['Content-Length'],
    maxAge: 600,
  });

export const createTrpcCors = (origins: string[]) =>
  cors({
    origin: origins,
    credentials: true,
  });
