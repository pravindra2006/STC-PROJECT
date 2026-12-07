import { APP_LOCALE, APP_TIMEZONE } from "../constants/app.ts";

type DateInput = Date | string | number;

const dateFormatter = new Intl.DateTimeFormat(APP_LOCALE, {
  timeZone: APP_TIMEZONE,
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat(APP_LOCALE, {
  timeZone: APP_TIMEZONE,
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

/** Format a date in the app timezone (APP_TIMEZONE). Use everywhere — never `toLocaleString()` ad hoc. */
export function formatDate(input: DateInput): string {
  return dateFormatter.format(new Date(input));
}

export function formatDateTime(input: DateInput): string {
  return dateTimeFormatter.format(new Date(input));
}
