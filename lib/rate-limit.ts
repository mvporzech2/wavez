import "server-only";

type Bucket = { count: number; reset: number };

const buckets = new Map<string, Bucket>();

export function limited(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
    }
    return false;
  }
  bucket.count += 1;
  return bucket.count > max;
}

export function clearLimit(key: string) {
  buckets.delete(key);
}
