import fs from "node:fs";
import path from "node:path";
import { getKv } from "./kv";

/**
 * Lightweight first-party visitor analytics for the whole site.
 * Events: path, referrer host, anonymous visitor id (random, localStorage),
 * timestamp. No IP, no fingerprinting. Stored in Vercel KV when linked,
 * otherwise a local JSON file (ephemeral on serverless — link KV for durable
 * counts). Aggregates are shown in /settings.
 */

const DATA_DIR = path.join(process.cwd(), ".data");
const VISITS_PATH = path.join(DATA_DIR, "site-visits.json");
const KV_KEY = "site_visits";
const MAX_VISITS = 20_000;

export interface SiteVisit {
  path: string;
  referrer: string;
  visitor: string;
  at: string;
}

export interface SiteAnalytics {
  storage: "kv" | "file";
  total: number;
  uniqueVisitors: number;
  today: number;
  last7: number;
  last30: number;
  topPages: { path: string; count: number }[];
  topReferrers: { referrer: string; count: number }[];
  byDay: { day: string; count: number }[];
}

function readFileVisits(): SiteVisit[] {
  try {
    if (!fs.existsSync(VISITS_PATH)) return [];
    const raw = JSON.parse(fs.readFileSync(VISITS_PATH, "utf8"));
    return Array.isArray(raw) ? (raw as SiteVisit[]) : [];
  } catch {
    return [];
  }
}

export async function recordSiteVisit(visit: SiteVisit): Promise<void> {
  const client = getKv();
  if (client) {
    try {
      await client.rpush(KV_KEY, visit);
      await client.ltrim(KV_KEY, -MAX_VISITS, -1);
      return;
    } catch {
      // fall through to file
    }
  }
  try {
    const visits = readFileVisits();
    visits.push(visit);
    const trimmed = visits.slice(-MAX_VISITS);
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(VISITS_PATH, JSON.stringify(trimmed));
  } catch {
    // Analytics must never break the request.
  }
}

export async function getSiteAnalytics(): Promise<SiteAnalytics> {
  let visits: SiteVisit[] = [];
  let storage: "kv" | "file" = "file";
  const client = getKv();
  if (client) {
    try {
      const raw = await client.lrange(KV_KEY, 0, -1);
      visits = (raw as unknown as SiteVisit[]).filter((v) => v && typeof v.at === "string");
      storage = "kv";
    } catch {
      visits = readFileVisits();
    }
  } else {
    visits = readFileVisits();
  }

  const now = Date.now();
  const dayMs = 86_400_000;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const unique = new Set(visits.map((v) => v.visitor));
  const inWindow = (ms: number) => visits.filter((v) => now - new Date(v.at).getTime() <= ms).length;

  const countBy = (key: (v: SiteVisit) => string) => {
    const map = new Map<string, number>();
    for (const v of visits) map.set(key(v), (map.get(key(v)) ?? 0) + 1);
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  };

  const byDayMap = new Map<string, number>();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(startOfToday.getTime() - i * dayMs);
    byDayMap.set(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, 0);
  }
  for (const v of visits) {
    const vd = new Date(v.at); const day = `${vd.getFullYear()}-${String(vd.getMonth() + 1).padStart(2, "0")}-${String(vd.getDate()).padStart(2, "0")}`;
    if (byDayMap.has(day)) byDayMap.set(day, (byDayMap.get(day) ?? 0) + 1);
  }

  return {
    storage,
    total: visits.length,
    uniqueVisitors: unique.size,
    today: visits.filter((v) => new Date(v.at).getTime() >= startOfToday.getTime()).length,
    last7: inWindow(7 * dayMs),
    last30: inWindow(30 * dayMs),
    topPages: countBy((v) => v.path).slice(0, 10).map(([p, count]) => ({ path: p, count })),
    topReferrers: countBy((v) => v.referrer || "Direct").slice(0, 8).map(([referrer, count]) => ({ referrer, count })),
    byDay: [...byDayMap.entries()].map(([day, count]) => ({ day, count })),
  };
}
