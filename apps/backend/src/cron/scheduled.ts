import type { Bindings } from "../config/env.ts";
import { getServices, type Services } from "../lib/container.ts";

type Job = (services: Services) => Promise<void>;

/**
 * Cron expression → job. Every key MUST also be listed under `triggers.crons`
 * in wrangler.jsonc (for every env).
 */
const jobs: Record<string, Job> = {
  "0 0 * * *": async ({ logger }) => {
    logger.info("daily maintenance tick");
  },
};

export async function handleScheduled(
  controller: ScheduledController,
  env: Bindings,
  ctx: ExecutionContext,
): Promise<void> {
  const services = getServices(env);
  const job = jobs[controller.cron];
  if (!job) {
    services.logger.warn("no job registered for cron", { cron: controller.cron });
    return;
  }
  ctx.waitUntil(job(services));
}
