import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import type { Database } from "@repo/db";
import { DEFAULT_ROLE } from "@repo/shared";
import type { AppConfig } from "../config/env.ts";
import type { TaskQueue } from "../queue/producer.ts";

type AuthDeps = { config: AppConfig; db: Database; tasks: TaskQueue };

/**
 * Better Auth instance. Emails are never sent inline — they are enqueued and
 * delivered by the queue consumer.
 *
 * Cookies: in production serve the web app and API from the same registrable
 * domain (example.com + api.example.com) so SameSite=Lax session cookies work
 * without third-party-cookie hacks.
 */
export function createAuth({ config, db, tasks }: AuthDeps) {
  const isProd = config.APP_ENV === "production";
  const google =
    config.GOOGLE_CLIENT_ID && config.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: config.GOOGLE_CLIENT_ID,
            clientSecret: config.GOOGLE_CLIENT_SECRET,
          },
        }
      : {};

  return betterAuth({
    appName: "STC",
    baseURL: config.BETTER_AUTH_URL,
    basePath: "/api/auth",
    secret: config.BETTER_AUTH_SECRET,
    trustedOrigins: config.CORS_ORIGINS,
    // Neon HTTP mode has no interactive transactions.
    database: prismaAdapter(db, { provider: "postgresql", transaction: false }),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      sendResetPassword: async ({ user, url }) => {
        await tasks.enqueue({
          type: "email.send",
          payload: {
            to: user.email,
            subject: "Reset your password",
            html: `<p>Reset your password: <a href="${url}">${url}</a></p>`,
            text: `Reset your password: ${url}`,
          },
        });
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: true,
      sendVerificationEmail: async ({ user, url }) => {
        await tasks.enqueue({
          type: "email.send",
          payload: {
            to: user.email,
            subject: "Verify your email",
            html: `<p>Verify your email: <a href="${url}">${url}</a></p>`,
            text: `Verify your email: ${url}`,
          },
        });
      },
    },
    socialProviders: google,
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: DEFAULT_ROLE,
          input: false,
        },
      },
    },
    session: {
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
    advanced: {
      useSecureCookies: isProd,
      defaultCookieAttributes: { sameSite: "lax", secure: isProd, httpOnly: true },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
export type AuthSession = Auth["$Infer"]["Session"];
export type AuthUser = AuthSession["user"];
