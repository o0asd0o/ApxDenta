import { toast } from 'sonner';

import { verifyEmail } from '@/lib/auth-client';

export type VerifyEmailFailureReason = 'invalid' | 'expired' | 'temporary';

export type VerifyEmailLoaderResult =
  | { verified: true }
  | { verified: false; reason: VerifyEmailFailureReason };

type VerifyEmailErrorLike = {
  code?: string;
  message?: string;
  status?: number;
};

type VerifyEmailDeps = {
  verify?: (params: { query: { token: string } }) => Promise<{
    error?: VerifyEmailErrorLike | null;
  }>;
  onSuccess?: () => void;
};

export const classifyVerifyEmailFailure = (
  error: VerifyEmailErrorLike | null | undefined,
): VerifyEmailFailureReason => {
  if ((error?.status ?? 0) >= 500) {
    return 'temporary';
  }

  const code = (error?.code ?? '').toLowerCase();
  const message = (error?.message ?? '').toLowerCase();

  if (code.includes('expired') || message.includes('expired')) {
    return 'expired';
  }

  if (
    code.includes('network') ||
    code.includes('timeout') ||
    code.includes('unavailable') ||
    message.includes('failed to fetch') ||
    message.includes('network')
  ) {
    return 'temporary';
  }

  return 'invalid';
};

export const verifyEmailToken = async (
  rawToken?: string,
  deps: VerifyEmailDeps = {},
): Promise<VerifyEmailLoaderResult> => {
  const token = rawToken?.trim();

  if (!token) {
    return { verified: false, reason: 'invalid' };
  }

  const verify = deps.verify ?? verifyEmail;

  const onSuccess =
    deps.onSuccess ?? (() => toast.success('Email verified successfully!'));

  try {
    const response = await verify({ query: { token } });

    if (response.error) {
      return {
        verified: false,
        reason: classifyVerifyEmailFailure(response.error),
      };
    }

    onSuccess();

    return { verified: true };
  } catch {
    return { verified: false, reason: 'temporary' };
  }
};
