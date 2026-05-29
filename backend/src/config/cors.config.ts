/**
 * Builds allowed CORS origins from FRONTEND_URL.
 * Supports comma-separated values for production + previews.
 */
export function getCorsOrigins(): string[] {
  const defaults = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
  ];

  const fromEnv = process.env.FRONTEND_URL;

  if (!fromEnv) {
    return defaults;
  }

  const parsed = fromEnv
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  return [...new Set([...parsed, ...defaults])];
}
