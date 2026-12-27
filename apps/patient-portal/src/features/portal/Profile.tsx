import { failure } from '@repo/browser/portal';
import { portalContact } from '@repo/schemas';
import { useMutation } from '@tanstack/react-query';
import React, { useState } from 'react';
import { toast } from 'sonner';

import { type PageProps } from './__helpers';
import { usePortal } from './use-portal';

type Props = PageProps;

const Profile: React.FC<Props> = ({ data: { identity } }) => {
  const { portal, refresh } = usePortal();
  const [phoneNumber, setPhone] = useState(identity.phoneNumber);
  const [address, setAddress] = useState(identity.address);
  const [reminders, setReminders] = useState(identity.reminders);

  const update = useMutation(
    portal.profile.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Profile saved');
      },
      onError: failure,
    }),
  );

  return (
    <>
      <h1>My profile</h1>
      <form
        className="pp-card space-y-5 max-w-2xl"
        onSubmit={(e) => {
          e.preventDefault();

          if (!portalContact.safeParse({ address, phoneNumber }).success) {
            toast.error('Check your phone number and address.');

            return;
          }

          update.mutate({ phoneNumber, address, reminders });
        }}
      >
        <div>
          <h2>
            {identity.firstName} {identity.lastName}
          </h2>
          <p>{identity.email}</p>
        </div>
        <label>
          Phone number
          <input
            type="tel"
            autoComplete="tel"
            required
            value={phoneNumber}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>
        <label>
          Home address
          <textarea
            autoComplete="street-address"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </label>
        <label className="flex! gap-3 items-center">
          <input
            type="checkbox"
            className="size-5"
            checked={reminders}
            onChange={(e) => setReminders(e.target.checked)}
          />
          Show reminders in Updates 24 hours before visits
        </label>
        <p>
          Changes also update your clinic contact details. For name or email
          changes, contact the clinic.
        </p>
        <button className="pp-btn" type="submit" disabled={update.isPending}>
          Save changes
        </button>
      </form>
    </>
  );
};

export default Profile;
