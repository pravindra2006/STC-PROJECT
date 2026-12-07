import type { Logger } from "../../lib/logger.ts";
import type { EmailMessage, EmailProvider } from "./types.ts";

/** Used when RESEND_API_KEY is not configured. Logs instead of sending. */
export class MockEmailProvider implements EmailProvider {
  readonly name = "mock";

  constructor(private readonly logger: Logger) {}

  async send(message: EmailMessage): Promise<void> {
    this.logger.info("[mock email]", {
      to: message.to,
      subject: message.subject,
      text: message.text,
    });
  }
}
