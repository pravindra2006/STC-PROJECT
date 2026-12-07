type Level = "debug" | "info" | "warn" | "error";
type Fields = Record<string, unknown>;

export interface Logger {
  debug(msg: string, fields?: Fields): void;
  info(msg: string, fields?: Fields): void;
  warn(msg: string, fields?: Fields): void;
  error(msg: string, fields?: Fields): void;
  child(fields: Fields): Logger;
}

function serializeError(value: unknown): unknown {
  if (value instanceof Error)
    return { name: value.name, message: value.message, stack: value.stack };
  return value;
}

/** Structured JSON logger — one line per event, picked up by Workers Observability. */
export function createLogger(base: Fields = {}, minLevel: Level = "info"): Logger {
  const order: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };

  const write = (level: Level, msg: string, fields?: Fields) => {
    if (order[level] < order[minLevel]) return;
    const entry: Fields = { level, msg, ...base };
    for (const [k, v] of Object.entries(fields ?? {})) entry[k] = serializeError(v);
    const line = JSON.stringify(entry);
    if (level === "error") console.error(line);
    else if (level === "warn") console.warn(line);
    else console.log(line); // eslint-disable-line no-console
  };

  return {
    debug: (m, f) => write("debug", m, f),
    info: (m, f) => write("info", m, f),
    warn: (m, f) => write("warn", m, f),
    error: (m, f) => write("error", m, f),
    child: (fields) => createLogger({ ...base, ...fields }, minLevel),
  };
}
