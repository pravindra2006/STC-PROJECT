import { zValidator } from "@hono/zod-validator";
import type { ApiSuccess } from "@repo/shared";
import type { Context, ValidationTargets } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import type { ZodType } from "zod";
import { ValidationError } from "../errors/app-error.ts";

/** Success envelope: `return ok(c, data)`. */
export function ok<T>(c: Context, data: T, status: ContentfulStatusCode = 200) {
  return c.json<ApiSuccess<T>>({ success: true, data }, status);
}

/**
 * Zod validation middleware with the project's error envelope.
 * Usage: `.post("/", validate("json", createThingSchema), (c) => c.req.valid("json"))`
 */
export function validate<Target extends keyof ValidationTargets, Schema extends ZodType>(
  target: Target,
  schema: Schema,
) {
  return zValidator(target, schema, (result) => {
    if (!result.success) {
      throw new ValidationError(
        result.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
        "Please check the entered details and try again.",
      );
    }
  });
}
