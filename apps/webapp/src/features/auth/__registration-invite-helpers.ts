export type InviteErrorState = 'invalid' | 'expired' | 'accepted';

type InviteErrorLike = {
  message?: string;
  data?: {
    code?: string;
  } | null;
};

export const resolveInviteErrorState = (
  error: InviteErrorLike | null | undefined,
): InviteErrorState => {
  const code = error?.data?.code;
  const message = (error?.message ?? '').toLowerCase();

  if (code === 'CONFLICT' || message.includes('already')) {
    return 'accepted';
  }

  if (code === 'BAD_REQUEST' && message.includes('expired')) {
    return 'expired';
  }

  return 'invalid';
};
