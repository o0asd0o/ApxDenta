import { Link } from '@tanstack/react-router';
import type React from 'react';

type ActivityTargetType =
  | 'account'
  | 'bill'
  | 'purchase'
  | 'expense'
  | 'stockOrder'
  | 'equipment';

type Props = {
  targetType: ActivityTargetType;
  targetId: string;
  party: string;
  onOpenAccount: (id: string) => void;
};

const linkStyle =
  'max-w-full cursor-pointer break-words text-left font-semibold text-primary-500 underline decoration-dashed underline-offset-4 hover:decoration-solid';

const AccountActivityLink: React.FC<Props> = ({
  targetType,
  targetId,
  party,
  onOpenAccount,
}) => {
  if (targetType === 'bill') {
    return (
      <Link
        className={linkStyle}
        to="/bills/$billId"
        params={{ billId: targetId }}
      >
        {party}
      </Link>
    );
  }

  if (targetType === 'stockOrder') {
    return (
      <Link
        className={linkStyle}
        to="/stocks/orders/$orderId"
        params={{ orderId: targetId }}
      >
        {party}
      </Link>
    );
  }

  if (targetType === 'purchase') {
    return (
      <Link className={linkStyle} to="/purchases">
        {party}
      </Link>
    );
  }

  if (targetType === 'expense') {
    return (
      <Link className={linkStyle} to="/expenses">
        {party}
      </Link>
    );
  }

  if (targetType === 'equipment') {
    return (
      <Link className={linkStyle} to="/peripherals">
        {party}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={linkStyle}
      onClick={() => onOpenAccount(targetId)}
    >
      {party}
    </button>
  );
};

export default AccountActivityLink;
