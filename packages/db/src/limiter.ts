/**
 * In-memory concurrency limiter. Neon's HTTP pooler rejects bursts of parallel
 * statements ("Failed to acquire permit"), so every query in an isolate goes
 * through one of these (default max 6 in flight). Excess queries wait in RAM.
 */
export class ConcurrencyLimiter {
  private active = 0;
  private readonly waiting: Array<() => void> = [];

  constructor(
    private readonly maxConcurrent: number,
    private readonly queueTimeoutMs: number,
  ) {}

  async run<T>(fn: () => Promise<T>): Promise<T> {
    if (this.active >= this.maxConcurrent) await this.acquireSlot();
    this.active++;
    try {
      return await fn();
    } finally {
      this.active--;
      this.waiting.shift()?.();
    }
  }

  private acquireSlot(): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      const entry = () => {
        clearTimeout(timer);
        resolve();
      };
      const timer = setTimeout(() => {
        const idx = this.waiting.indexOf(entry);
        if (idx !== -1) this.waiting.splice(idx, 1);
        reject(new QueueTimeoutError());
      }, this.queueTimeoutMs);
      this.waiting.push(entry);
    });
  }
}

export class QueueTimeoutError extends Error {
  constructor() {
    super("Database concurrency queue timeout");
    this.name = "QueueTimeoutError";
  }
}
