type LogLevel = "info" | "warn" | "error";

const REDACTED_KEYS = new Set([
  "password",
  "password_hash",
  "token",
  "secret",
  "code_hash",
  "code",
  "otp",
  "razorpay_signature",
  "authorization",
  "storage_path",
  "document_url",
]);

function redact(obj: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (REDACTED_KEYS.has(k.toLowerCase())) {
      out[k] = "[REDACTED]";
    } else if (v && typeof v === "object" && !Array.isArray(v)) {
      out[k] = redact(v as Record<string, unknown>);
    } else {
      out[k] = v;
    }
  }
  return out;
}

function writeLog(
  level: LogLevel,
  event: string,
  meta: Record<string, unknown> = {}
) {
  const payload = JSON.stringify({
    ts: new Date().toISOString(),
    level,
    module: typeof meta.module === "string" ? meta.module : "app",
    correlationId:
      typeof meta.correlationId === "string" ? meta.correlationId : undefined,
    event,
    ...redact(meta),
  });
  if (level === "error") {
    console.error(payload);
  } else if (level === "warn") {
    console.warn(payload);
  } else {
    console.info(payload);
  }
}

export const logger = {
  info: (event: string, meta?: Record<string, unknown>) =>
    writeLog("info", event, meta),
  warn: (event: string, meta?: Record<string, unknown>) =>
    writeLog("warn", event, meta),
  error: (event: string, meta?: Record<string, unknown>) =>
    writeLog("error", event, meta),
};
