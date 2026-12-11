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

const weekdayUsFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  timeZone: APP_TIMEZONE,
});

const monthUsFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: APP_TIMEZONE,
});

const shortDayWithMonthFormatter = new Intl.DateTimeFormat(APP_LOCALE, {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: APP_TIMEZONE,
});

const shortDayOnlyFormatter = new Intl.DateTimeFormat(APP_LOCALE, {
  weekday: "short",
  day: "numeric",
  timeZone: APP_TIMEZONE,
});

/** Format a date in the app timezone (APP_TIMEZONE). Use everywhere — never `toLocaleString()` ad hoc. */
export function formatDate(input: DateInput): string {
  return dateFormatter.format(new Date(input));
}

export function formatDateTime(input: DateInput): string {
  return dateTimeFormatter.format(new Date(input));
}

export type DeliveryEstimate = {
  today: string;
  window: string;
};

/**
 * Computes a deterministic delivery estimate window in `APP_TIMEZONE`,
 * skipping Sundays, given a reference timestamp (`nowMs`).
 */
export function getDeliveryEstimate(
  minDays: number,
  maxDays: number,
  nowMs: number = Date.now(),
): DeliveryEstimate {
  const now = new Date(nowMs);
  const addBusinessDays = (days: number) => {
    const candidate = new Date(nowMs + days * 86_400_000);
    return weekdayUsFormatter.format(candidate) === "Sun"
      ? new Date(candidate.getTime() + 86_400_000)
      : candidate;
  };

  const start = addBusinessDays(Math.max(1, minDays));
  const end = addBusinessDays(Math.max(minDays, maxDays));
  const sameMonth = monthUsFormatter.format(start) === monthUsFormatter.format(end);

  return {
    today: shortDayWithMonthFormatter.format(now),
    window:
      start.getDate() === end.getDate() && sameMonth
        ? shortDayWithMonthFormatter.format(end)
        : `${sameMonth ? shortDayOnlyFormatter.format(start) : shortDayWithMonthFormatter.format(start)} – ${shortDayWithMonthFormatter.format(end)}`,
  };
}
