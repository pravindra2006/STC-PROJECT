import type { Bindings } from "../config/env.ts";
import { getServices } from "../lib/container.ts";
import { taskHandlers } from "./handlers.ts";
import type { TaskMessage } from "./messages.ts";

const MAX_ATTEMPTS = 5;

/** Queue consumer: each message is acked or retried individually (exponential delay). */
export async function handleQueue(
  batch: MessageBatch<TaskMessage>,
  env: Bindings,
): Promise<void> {
  const services = getServices(env);
  const log = services.logger.child({ component: "queue", queue: batch.queue });

  for (const msg of batch.messages) {
    const { type, payload } = msg.body;
    try {
      const handler = taskHandlers[type] as (
        p: typeof payload,
        s: typeof services,
      ) => Promise<void>;
      await handler(payload, services);
      msg.ack();
    } catch (err) {
      log.error("task failed", { type, attempt: msg.attempts, err });
      if (msg.attempts >= MAX_ATTEMPTS)
        msg.ack(); // give up; configure a DLQ in wrangler for these
      else msg.retry({ delaySeconds: 2 ** msg.attempts * 5 });
    }
  }
}
