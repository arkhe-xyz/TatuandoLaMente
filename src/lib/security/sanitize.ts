export class PayloadTooLargeError extends Error {
  readonly status = 413;
  constructor(message = "La solicitud excede el tamaño máximo permitido.") {
    super(message);
  }
}

export class InvalidJsonError extends Error {
  readonly status = 400;
  constructor(message = "Formato de datos inválido.") {
    super(message);
  }
}

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function hasForbiddenKeys(value: unknown, depth = 0): boolean {
  if (depth > 8 || value === null || typeof value !== "object") {
    return false;
  }

  if (Array.isArray(value)) {
    return value.some((item) => hasForbiddenKeys(item, depth + 1));
  }

  const record = value as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    if (FORBIDDEN_KEYS.has(key)) {
      return true;
    }
    if (hasForbiddenKeys(record[key], depth + 1)) {
      return true;
    }
  }
  return false;
}

/**
 * Reads and parses a JSON request body while enforcing a hard byte limit
 * and blocking prototype-pollution keys.
 */
export async function assertJsonBodySize(
  request: Request,
  maxBytes: number
): Promise<unknown> {
  const raw = await request.text();
  if (Buffer.byteLength(raw, "utf8") > maxBytes) {
    throw new PayloadTooLargeError();
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new InvalidJsonError();
  }

  if (
    parsed === null ||
    typeof parsed !== "object" ||
    Array.isArray(parsed) ||
    hasForbiddenKeys(parsed)
  ) {
    throw new InvalidJsonError();
  }

  return parsed;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Normalizes a body zone string into a safe Firestore map key (`a-z0-9_`),
 * preventing dot-path injection in Firestore field updates.
 */
export function normalizeBodyZone(raw: string): string {
  const cleaned = raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);

  return cleaned || "sin_especificar";
}
