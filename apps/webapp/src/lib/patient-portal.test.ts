import { describe, expect, it } from 'vitest';

import { patientPortalUrl, redirectToPatientPortal } from './patient-portal';

describe('patient portal links', () => {
  it('preserves the visit search and fragment on the dedicated origin', () => {
    const href = '/portal/intake?visit=abc-123#form';

    const origin = new URL(import.meta.env.VITE_PUBLIC_PATIENT_PORTAL_URL)
      .origin;

    expect(patientPortalUrl).toBe(origin + '/portal');
    expect(() => redirectToPatientPortal({ location: { href } })).toThrow(
      expect.objectContaining({
        href: origin + href,
        replace: true,
        reloadDocument: true,
      }),
    );
  });
});
