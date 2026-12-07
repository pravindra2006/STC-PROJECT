import type { TaskMessage } from "./messages.ts";

/** Thin typed wrapper over the Queue binding so callers never construct raw messages. */
export type TaskQueue = {
  enqueue(message: TaskMessage, options?: QueueSendOptions): Promise<void>;
};

export function createTaskQueue(queue: Queue<TaskMessage>): TaskQueue {
  return {
    enqueue: async (message, options) => {
      await queue.send(message, options);
    },
  };
}
