import { redirect } from '@tanstack/react-router';

const portalOrigin = new URL(import.meta.env.VITE_PUBLIC_PATIENT_PORTAL_URL)
  .origin;

export const patientPortalUrl = portalOrigin + '/portal';

export function redirectToPatientPortal({
  location,
}: {
  location: { href: string };
}) {
  throw redirect({
    href: portalOrigin + location.href,
    replace: true,
    reloadDocument: true,
  });
}
