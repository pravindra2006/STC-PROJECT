import type { Services } from "../lib/container.ts";
import type { TaskPayload, TaskType } from "./messages.ts";

type Handlers = {
  [T in TaskType]: (payload: TaskPayload<T>, services: Services) => Promise<void>;
};

export const taskHandlers: Handlers = {
  "email.send": async (payload, { email }) => {
    await email.send(payload);
  },
};
