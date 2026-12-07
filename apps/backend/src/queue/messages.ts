import type { EmailMessage } from "../providers/email/types.ts";

/**
 * Discriminated union of every background task. Add a variant here, then a
 * handler in `queue/handlers.ts` — the compiler forces the two to stay in sync.
 */
export type TaskMessage = { type: "email.send"; payload: EmailMessage };

export type TaskType = TaskMessage["type"];
export type TaskPayload<T extends TaskType> = Extract<
  TaskMessage,
  { type: T }
>["payload"];
