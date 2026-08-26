/**
 * Logging Layer
 * A single seam for structured logs. Today it writes to the console with a
 * consistent shape; swapping in Sentry/Axiom/Datadog later means editing
 * this file only, not every call site.
 */

type LogLevel = "debug" | "info" | "warn" | "error";

interface LogFields {
  [key: string]: unknown;
}

function emit(level: LogLevel, message: string, fields?: LogFields) {
  const payload = {
    level,
    message,
    timestamp: new Date().toISOString(),
    ...fields,
  };

  if (process.env.NODE_ENV === "development") {
    console[level === "debug" ? "log" : level](`[mugox:${level}]`, message, fields ?? "");
    return;
  }

  // Production: structured single-line JSON, ready to pipe to a log sink.
  console[level === "debug" ? "log" : level](JSON.stringify(payload));
}

export const logger = {
  debug: (message: string, fields?: LogFields) => emit("debug", message, fields),
  info: (message: string, fields?: LogFields) => emit("info", message, fields),
  warn: (message: string, fields?: LogFields) => emit("warn", message, fields),
  error: (message: string, fields?: LogFields) => emit("error", message, fields),
};
