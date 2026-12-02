interface RateLimitBucket {
  timestamps: number[];
}

const globalForRateLimit = globalThis as unknown as {
  __tlmRateLimitStore?: Map<string, RateLimitBucket>;
};

const store =
  globalForRateLimit.__tlmRateLimitStore ??
  new Map<string, RateLimitBucket>();

if (!globalForRateLimit.__tlmRateLimitStore) {
  globalForRateLimit.__tlmRateLimitStore = store;
}

export function getClientIp(request: Request): string {
  const netlifyIp = request.headers.get("x-nf-client-connection-ip");
  if (netlifyIp) return netlifyIp.trim();

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  return "unknown";
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const windowStart = now - windowMs;

  if (store.size > 5000) {
    for (const [entryKey, bucket] of store.entries()) {
      const fresh = bucket.timestamps.filter((ts) => ts > windowStart);
      if (fresh.length === 0) {
        store.delete(entryKey);
      } else {
        bucket.timestamps = fresh;
      }
    }
  }

  const bucket = store.get(key) ?? { timestamps: [] };
  const recent = bucket.timestamps.filter((ts) => ts > windowStart);

  if (recent.length >= limit) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000)
    );
    bucket.timestamps = recent;
    store.set(key, bucket);
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  bucket.timestamps = recent;
  store.set(key, bucket);
  return { allowed: true, retryAfterSeconds: 0 };
}
