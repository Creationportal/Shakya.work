"use client";

import { useEffect, useState } from "react";
import type { SiteAnalytics } from "@/lib/site-analytics";

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-line bg-paper p-4">
      <p className="text-2xl font-semibold tracking-tight text-ink">{value.toLocaleString()}</p>
      <p className="mt-1 text-[10px] font-medium uppercase tracking-widest text-muted">{label}</p>
    </div>
  );
}

export default function VisitorAnalyticsDashboard() {
  const [data, setData] = useState<SiteAnalytics | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("/api/analytics/summary", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: SiteAnalytics) => setData(d))
      .catch(() => setError(true));
  }, []);

  const maxDay = Math.max(1, ...(data?.byDay.map((d) => d.count) ?? [1]));
  const maxPage = Math.max(1, ...(data?.topPages.map((p) => p.count) ?? [1]));

  return (
    <section className="mt-10 rounded-lg border border-line bg-surface p-6">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-accent">Website Visitors</h2>
      {!data && !error && <p className="mt-4 text-sm text-muted">Loading…</p>}
      {error && <p className="mt-4 text-sm text-red-500">Could not load visitor analytics.</p>}
      {data && (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            <Stat label="Total views" value={data.total} />
            <Stat label="Unique visitors" value={data.uniqueVisitors} />
            <Stat label="Today" value={data.today} />
            <Stat label="Last 7 days" value={data.last7} />
            <Stat label="Last 30 days" value={data.last30} />
          </div>

          <h3 className="mt-6 text-xs font-semibold uppercase tracking-widest text-muted">Views — last 14 days</h3>
          <div className="mt-3 flex h-24 items-end gap-1">
            {data.byDay.map((d) => (
              <div key={d.day} className="group flex flex-1 flex-col items-center gap-1" title={`${d.day}: ${d.count}`}>
                <div className="w-full rounded-t bg-accent/70" style={{ height: `${Math.max(4, (d.count / maxDay) * 80)}px` }} />
                <span className="text-[9px] text-muted">{d.day.slice(8)}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">Top pages</h3>
              {data.topPages.length === 0 && <p className="mt-2 text-sm text-muted">No views yet — counting starts now.</p>}
              <ul className="mt-2 space-y-2">
                {data.topPages.map((p) => (
                  <li key={p.path}>
                    <div className="flex justify-between text-sm"><span className="truncate text-ink">{p.path}</span><span className="text-muted">{p.count}</span></div>
                    <div className="mt-1 h-1.5 rounded bg-line"><div className="h-1.5 rounded bg-accent" style={{ width: `${(p.count / maxPage) * 100}%` }} /></div>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">Referrers</h3>
              {data.topReferrers.length === 0 && <p className="mt-2 text-sm text-muted">—</p>}
              <ul className="mt-2 space-y-1.5">
                {data.topReferrers.map((r) => (
                  <li key={r.referrer} className="flex justify-between text-sm"><span className="truncate text-ink">{r.referrer}</span><span className="text-muted">{r.count}</span></li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-6 text-xs text-muted">
            First-party counting (anonymous id, no IP stored). Your own /settings visits are excluded.
            {data.storage === "file"
              ? " Storage: local file — counts can reset on redeploy until a Vercel KV store is linked (Vercel → Storage → create KV → connect to this project)."
              : " Storage: Vercel KV (durable)."}
          </p>
        </>
      )}
    </section>
  );
}
