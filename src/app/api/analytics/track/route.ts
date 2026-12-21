import { NextResponse } from "next/server";
import { recordSiteVisit } from "@/lib/site-analytics";

const BOT_RE = /bot|crawler|spider|headless|lighthouse|preview|monitor/i;

export async function POST(req: Request) {
  try {
    const ua = req.headers.get("user-agent") ?? "";
    if (BOT_RE.test(ua)) return NextResponse.json({ ok: true, skipped: "bot" });
    const body = (await req.json()) as { path?: string; referrer?: string; visitor?: string };
    const path = typeof body.path === "string" ? body.path.slice(0, 200) : "/";
    if (!path.startsWith("/") || path.startsWith("/settings") || path.startsWith("/api")) {
      return NextResponse.json({ ok: true, skipped: "path" });
    }
    let referrer = "";
    if (typeof body.referrer === "string" && body.referrer) {
      try {
        const host = new URL(body.referrer).hostname;
        if (host && !host.endsWith("shakya.work")) referrer = host.slice(0, 100);
      } catch { /* ignore */ }
    }
    const visitor = typeof body.visitor === "string" && body.visitor.length <= 64 ? body.visitor : "unknown";
    await recordSiteVisit({ path, referrer, visitor, at: new Date().toISOString() });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
