import { betterAuth, logger } from 'better-auth';
import { APIError } from 'better-auth/api';
import { createAuthMiddleware, organization } from 'better-auth/plugins';
import { z } from 'zod';

import type { DatabaseInstance } from '@/db/client';

import { getOrganizationIdForUser } from './db-operations/organization';
import {
  getInActiveStaffByEmail,
  getInactiveStaffByUserId,
} from './db-operations/staffs';
import { sendResetPasswordEmail, sendVerificationEmail } from './emails/user';
import { accessControl } from './permissions/__common';
import { admin } from './permissions/admin';
import { doctor } from './permissions/doctor';
import { genStaff } from './permissions/genStaff';
import { owner } from './permissions/owner';

const SECONDS_PER_HOUR = 3600;

const DEACTIVATED_ACCOUNT_MESSAGE =
  'Your account is deactivated. Please contact admin for more information.';

const emailSignInBodySchema = z.object({
  email: z.string().min(1),
});

export interface AuthOptions {
  webUrl: string;
  googleCredentials: {
    clientId: string;
    clientSecret: string;
  };
  authSecret: string;
  db: DatabaseInstance;
}

export type AuthInstance = ReturnType<typeof createAuth>;

export const createAuth: (_: AuthOptions) => ReturnType<typeof betterAuth> = ({
  webUrl,
  db,
  authSecret,
  googleCredentials,
}: AuthOptions) => {
  return betterAuth({
    rateLimit: { window: 20, max: 80 },

    logger: {
      disabled: false,
      level: 'error',
      log: (level, message, ...args) => {
        logger[level](
          message,
          `timestamp: ${new Date().toISOString()}`,
          ...args,
        );
      },
    },
    databaseHooks: {
      session: {
        create: {
          async before(session) {
            const [activeOrganizationId, inactiveStaff] = await Promise.all([
              getOrganizationIdForUser(db, session.userId),
              getInactiveStaffByUserId(db, session.userId),
            ]);

            if (inactiveStaff?.id) {
              throw new APIError('UNAUTHORIZED', {
                message: DEACTIVATED_ACCOUNT_MESSAGE,
              });
            }

            return { data: { ...session, activeOrganizationId } };
          },
        },
      },
    },
    secret: authSecret,
    trustedOrigins: [webUrl].map((url) => new URL(url).origin),
    database: { db, type: 'postgres' },

    session: {
      expiresIn: 60 * 60 * 24 * 1,
      updateAge: 60 * 60 * 4,
      cookieCache: {
        enabled: true,
        maxAge: SECONDS_PER_HOUR,
      },
    },

    emailVerification: {
      autoSignInAfterVerification: true,
      async sendVerificationEmail({ user, token }) {
        await sendVerificationEmail({
          email: user.email,
          name: user.name,
          token,
          publicWebUrl: webUrl,
        });
      },

      sendOnSignUp: true,
      expiresIn: SECONDS_PER_HOUR,
    },
    emailAndPassword: {
      enabled: true,
      autoSignIn: true,
      minPasswordLength: 8,
      revokeSessionsOnPasswordReset: true,
      resetPasswordTokenExpiresIn: SECONDS_PER_HOUR,
      requireEmailVerification: true,

      async sendResetPassword({ user, token }) {
        await sendResetPasswordEmail({
          email: user.email,
          name: user.name,
          token,
          publicWebUrl: webUrl,
        });
      },
    },

    account: {
      accountLinking: {
        enabled: true,
        trustedProviders: ['google'],
      },
    },
    user: {
      deleteUser: {
        enabled: true,
      },
    },

    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path.startsWith('/sign-in/email')) {
          const parsedBody = emailSignInBodySchema.safeParse(ctx.body);

          if (parsedBody.success) {
            const staff = await getInActiveStaffByEmail(
              db,
              parsedBody.data.email,
            );

            if (staff?.id) {
              throw new APIError('UNAUTHORIZED', {
                message: DEACTIVATED_ACCOUNT_MESSAGE,
              });
            }
          }
        }
      }),
    },
    socialProviders: {
      google: { ...googleCredentials },
    },
    plugins: [
      organization({
        organizationDeletion: { disabled: false },
        ac: accessControl,
        roles: { genStaff, admin, doctor, owner },
        schema: {
          organization: {
            additionalFields: {
              address: { type: 'string', required: false },
              lat: { type: 'number', required: false },
              long: { type: 'number', required: false },
              slogan: { type: 'string', required: true },
            },
          },
        },
      }),
    ],
  });
};
