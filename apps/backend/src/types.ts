import type { Bindings } from "./config/env.ts";
import type { AuthSession, AuthUser } from "./lib/auth.ts";
import type { Services } from "./lib/container.ts";

/** Hono generic for every router: `new Hono<AppEnv>()`. */
export type AppEnv = {
  Bindings: Bindings;
  Variables: {
    services: Services;
    requestId: string;
    user: AuthUser | null;
    session: AuthSession["session"] | null;
  };
};
