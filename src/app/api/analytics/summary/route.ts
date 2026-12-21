import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SETTINGS_COOKIE } from "@/lib/settings/store";
import { getSiteAnalytics } from "@/lib/site-analytics";

export async function GET() {
  const cookieStore = await cookies();
  if (cookieStore.get(SETTINGS_COOKIE)?.value !== "1") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(await getSiteAnalytics(), { headers: { "Cache-Control": "no-store" } });
}
