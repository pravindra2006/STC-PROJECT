export type EmailMessage = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

/** Provider interface — real implementation + Mock fallback when credentials are absent. */
export interface EmailProvider {
  readonly name: string;
  send(message: EmailMessage): Promise<void>;
}
