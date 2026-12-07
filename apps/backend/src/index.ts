import * as Sentry from "@sentry/cloudflare";
import { app } from "./app.ts";
import type { Bindings } from "./config/env.ts";
import { handleScheduled } from "./cron/scheduled.ts";
import { handleQueue } from "./queue/consumer.ts";
import type { TaskMessage } from "./queue/messages.ts";

const handler = {
  fetch: app.fetch,
  queue: handleQueue,
  scheduled: handleScheduled,
} satisfies ExportedHandler<Bindings, TaskMessage>;

export default Sentry.withSentry(
  (env: Bindings) => ({
    dsn: env.SENTRY_DSN,
    enabled: Boolean(env.SENTRY_DSN),
    environment: env.APP_ENV,
    tracesSampleRate: env.APP_ENV === "production" ? 0.1 : 1.0,
  }),
  handler,
);
