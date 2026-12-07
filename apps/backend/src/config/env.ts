import { z } from "zod";
import type { TaskMessage } from "../queue/messages.ts";

const optionalString = z
  .string()
  .optional()
  .transform((v) => (v && v.trim() !== "" ? v.trim() : undefined));

const csv = z.string().transform((s) =>
  s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean),
);

/**
 * Single source of truth for Worker configuration (wrangler `vars` + secrets).
 * Adding a variable? Update: this schema, wrangler.jsonc (non-secret) or
 * .dev.vars.example (secret), and context/architecture.md.
 */
export const envSchema = z.object({
  // vars (wrangler.jsonc)
  APP_ENV: z.enum(["development", "production"]),
  FRONTEND_URL: z.url(),
  BETTER_AUTH_URL: z.url(),
  CORS_ORIGINS: csv,
  EMAIL_FROM: z.string().min(1),
  CACHE_ENABLED: z.enum(["true", "false"]).transform((v) => v === "true"),

  // secrets (.dev.vars / wrangler secret put)
  DATABASE_URL: z.string().min(1),
  BETTER_AUTH_SECRET: z.string().min(32),
  GOOGLE_CLIENT_ID: optionalString,
  GOOGLE_CLIENT_SECRET: optionalString,
  UPSTASH_REDIS_REST_URL: optionalString,
  UPSTASH_REDIS_REST_TOKEN: optionalString,
  RESEND_API_KEY: optionalString,
  SENTRY_DSN: optionalString,
});

export type AppConfig = z.infer<typeof envSchema>;

/** Raw Worker `env` as Cloudflare hands it to us: string vars + resource bindings. */
export type Bindings = z.input<typeof envSchema> & {
  MEDIA_BUCKET: R2Bucket;
  TASK_QUEUE: Queue<TaskMessage>;
};

const parsed = new WeakMap<object, AppConfig>();

/** Validate once per isolate; fail fast with a readable message on misconfiguration. */
export function loadConfig(env: Bindings): AppConfig {
  const hit = parsed.get(env);
  if (hit) return hit;

  const result = envSchema.safeParse(env);
  if (!result.success) {
    throw new Error(`Invalid Worker environment:\n${z.prettifyError(result.error)}`);
  }
  parsed.set(env, result.data);
  return result.data;
}
