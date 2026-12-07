import type { AppConfig } from "../../config/env.ts";
import type { Logger } from "../../lib/logger.ts";
import { MockEmailProvider } from "./mock.provider.ts";
import { ResendEmailProvider } from "./resend.provider.ts";
import type { EmailProvider } from "./types.ts";

export type { EmailMessage, EmailProvider } from "./types.ts";

export function createEmailProvider(config: AppConfig, logger: Logger): EmailProvider {
  return config.RESEND_API_KEY
    ? new ResendEmailProvider(config.RESEND_API_KEY, config.EMAIL_FROM)
    : new MockEmailProvider(logger);
}
