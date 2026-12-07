import { z } from "zod";

export const healthSchema = z.object({
  status: z.enum(["ok", "degraded"]),
  environment: z.string(),
  timestamp: z.string(),
  checks: z.object({
    database: z.enum(["up", "down", "skipped"]),
    cache: z.enum(["up", "down", "disabled"]),
  }),
});
export type Health = z.infer<typeof healthSchema>;
