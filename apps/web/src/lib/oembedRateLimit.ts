const WINDOW_MS = 60_000;
const MAX_REQUESTS = 30;

const buckets = new Map<string, number[]>();

export function checkOembedRateLimit(userId: string): boolean {
  const now = Date.now();
  const list = buckets.get(userId) ?? [];
  const recent = list.filter(ts => now - ts < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    buckets.set(userId, recent);
    return false;
  }
  recent.push(now);
  buckets.set(userId, recent);
  return true;
}
