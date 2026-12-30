import "server-only";

// The total lives in an Upstash Redis store connected to the Vercel project,
// which sets these values. Only the number is kept, nothing about the visitor.
const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
// Preview builds count separately, so testing never adds to the real total.
const key = process.env.VERCEL_ENV === "production" ? "visits" : "visits:test";

let local = 0; // stands in for the store on a laptop, and starts again with the server

/** Reads the total, adding one first for a new visit. Undefined when there is no store to ask. */
export async function visits(isNew: boolean): Promise<number | undefined> {
  if (!url || !token) return process.env.VERCEL ? undefined : (local += isNew ? 1 : 0);
  try {
    const res = await fetch(url, {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(4000),
      headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(isNew ? ["INCR", key] : ["GET", key]),
    });
    if (!res.ok) throw new Error(`the store answered ${res.status}`);
    return Number((await res.json()).result ?? 0);
  } catch (e) {
    console.error("Visit counter:", e);
  }
}
