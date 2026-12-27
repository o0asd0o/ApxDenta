import { doctor, when } from '@repo/browser/portal';
import { formatBillMoney } from '@repo/domain/billing';
import type React from 'react';

type Props = {
  selected?: { name: string; price: number };
  slot?: { startTime: Date };
  dentist?: { firstName: string; lastName: string };
  pending: boolean;
  onSend: () => void;
};

const BookingReview: React.FC<Props> = ({
  selected,
  slot,
  dentist,
  pending,
  onSend,
}) => (
  <section className="pp-card space-y-4">
    <h2>Review request</h2>
    {selected && (
      <>
        <strong className="block">{selected.name}</strong>
        <p>Estimated fee · {formatBillMoney(selected.price)}</p>
      </>
    )}
    {slot && dentist ? (
      <p>
        {doctor(dentist)}
        <br />
        {when(slot.startTime)}
      </p>
    ) : (
      <p>Choose a time to continue.</p>
    )}
    <button
      type="button"
      className="pp-btn w-full"
      disabled={!slot || pending}
      onClick={onSend}
    >
      Send request
    </button>
    <p>The clinic will review your request. Check Updates for the decision.</p>
  </section>
);

export default BookingReview;
