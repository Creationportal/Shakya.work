"use client";

import { useMemo, useState } from "react";

type Lang = "en" | "zh";
type Decision = "keep" | "drop" | "review";

interface Sub {
  id: string;
  name: string;
  category: string;
  monthly: number;
  seats: number;
  lastUsedDays: number;
  renewal: string;
  decision: Decision;
}

const INITIAL: Sub[] = [
  { id: "s1", name: "AI Chat Pro (sample)", category: "AI", monthly: 120, seats: 6, lastUsedDays: 1, renewal: "Dec 28", decision: "keep" },
  { id: "s2", name: "Speech API (sample)", category: "AI", monthly: 100, seats: 1, lastUsedDays: 74, renewal: "Jan 3", decision: "review" },
  { id: "s3", name: "Realtime Voice (sample)", category: "AI", monthly: 50, seats: 1, lastUsedDays: 61, renewal: "Jan 9", decision: "review" },
  { id: "s4", name: "Docs Platform (sample)", category: "Docs", monthly: 79, seats: 4, lastUsedDays: 45, renewal: "Jan 12", decision: "review" },
  { id: "s5", name: "Automation Tool (sample)", category: "Ops", monthly: 30, seats: 2, lastUsedDays: 88, renewal: "Jan 15", decision: "review" },
  { id: "s6", name: "Database Cloud (sample)", category: "Infra", monthly: 25, seats: 1, lastUsedDays: 52, renewal: "Jan 18", decision: "review" },
  { id: "s7", name: "Design Suite (sample)", category: "Design", monthly: 90, seats: 3, lastUsedDays: 2, renewal: "Jan 20", decision: "keep" },
  { id: "s8", name: "Analytics (sample)", category: "Data", monthly: 149, seats: 5, lastUsedDays: 5, renewal: "Jan 22", decision: "keep" },
  { id: "s9", name: "VPN Annual (sample)", category: "Infra", monthly: 3420, seats: 40, lastUsedDays: 1, renewal: "Annual — separate", decision: "keep" },
];

export default function Dsaver({ lang }: { lang: Lang }) {
  const zh = lang === "zh";
  const [subs, setSubs] = useState<Sub[]>(INITIAL);
  const [name, setName] = useState("");
  const [monthly, setMonthly] = useState("49");
  const [category, setCategory] = useState("AI");

  const monthlySubs = subs.filter((s) => s.id !== "s9");
  const dropped = monthlySubs.filter((s) => s.decision === "drop");
  const kept = monthlySubs.filter((s) => s.decision === "keep");
  const review = monthlySubs.filter((s) => s.decision === "review");
  const saveMonth = dropped.reduce((a, s) => a + s.monthly, 0);
  const spendMonth = monthlySubs.filter((s) => s.decision !== "drop").reduce((a, s) => a + s.monthly, 0);
  const zombie = review.filter((s) => s.lastUsedDays > 30);
  const zombieCost = zombie.reduce((a, s) => a + s.monthly, 0);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    monthlySubs.forEach((s) => map.set(s.category, (map.get(s.category) ?? 0) + s.monthly));
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [subs]);
  const maxCat = Math.max(1, ...byCategory.map(([, v]) => v));

  function setDecision(id: string, decision: Decision) {
    setSubs((prev) => prev.map((s) => (s.id === id ? { ...s, decision } : s)));
  }

  function addSub() {
    const price = Math.max(0, Number(monthly) || 0);
    if (!name.trim() || price <= 0) return;
    setSubs((prev) => [...prev, {
      id: `u${Date.now()}`, name: name.trim(), category, monthly: price,
      seats: 1, lastUsedDays: 0, renewal: zh ? "下月" : "Next month", decision: "review",
    }]);
    setName("");
  }

  const btn = "rounded-md bg-accent px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-opacity hover:opacity-90";
  const panel = "rounded-xl border border-line bg-surface p-4";
  const panelTitle = "text-xs font-semibold uppercase tracking-wider text-accent";
  const decCls: Record<Decision, string> = {
    keep: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    drop: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
    review: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  };
  const decLabel: Record<Decision, string> = zh
    ? { keep: "保留", drop: "停掉", review: "待审" }
    : { keep: "Keep", drop: "Drop", review: "Review" };

  return (
    <div className="mx-auto max-w-6xl px-5 pb-20">
      <div className="mb-4 flex flex-wrap gap-2">
        <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">{zh ? "示例数据 · 虚构服务与价格" : "Sample data · fictional services and prices"}</span>
        <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">{zh ? "规则：只算月付；年付单独列；一次性付款不是节省" : "Rule: monthly only; annual separate; one-offs are not savings"}</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: zh ? "当前月支出" : "Monthly spend", value: `$${spendMonth.toFixed(0)}` },
          { label: zh ? "停掉可省 / 月" : "Saving if dropped / mo", value: `$${saveMonth.toFixed(0)}` },
          { label: zh ? "年化节省" : "Annualised saving", value: `$${(saveMonth * 12).toLocaleString()}` },
          { label: zh ? "僵尸订阅（30天未用）" : "Zombie subs (unused 30d+)", value: `${zombie.length} · $${zombieCost.toFixed(0)}/mo` },
        ].map((k) => (
          <div key={k.label} className={panel}>
            <div className="text-xs uppercase tracking-wider text-muted">{k.label}</div>
            <div className="mt-1 text-2xl font-semibold text-ink">{k.value}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className={`${panel} lg:col-span-3`}>
          <h2 className={panelTitle}>{zh ? "订阅清单 — 逐项决定" : "Subscriptions — decide each one"}</h2>
          <div className="mt-3 space-y-3">
            {subs.map((s) => (
              <div key={s.id} className="rounded-lg border border-line bg-paper p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-ink">{s.name}</span>
                  <span className="rounded-full bg-zinc-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">{s.category}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${decCls[s.decision]}`}>{decLabel[s.decision]}</span>
                  {s.lastUsedDays > 30 && <span className="text-xs font-medium text-rose-600">{zh ? `${s.lastUsedDays} 天未使用` : `unused ${s.lastUsedDays}d`}</span>}
                </div>
                <div className="mt-1 flex flex-wrap justify-between gap-2 text-xs text-muted">
                  <span>{s.id === "s9" ? `$${s.monthly.toLocaleString()}${zh ? "/年（单独列，不计入月节省）" : "/yr (separate, excluded from monthly saving)"}` : `$${s.monthly}/mo`} · {s.seats} {zh ? "席位" : "seat(s)"}</span>
                  <span>{zh ? "续费" : "Renews"}: {s.renewal}</span>
                </div>
                <div className="mt-2 flex gap-2">
                  {(["keep", "review", "drop"] as Decision[]).map((d) => (
                    <button key={d} onClick={() => setDecision(s.id, d)}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold uppercase tracking-wider ${s.decision === d ? "bg-accent text-white" : "border border-line bg-surface text-ink hover:opacity-80"}`}>
                      {decLabel[d]}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 border-t border-line pt-4">
            <h3 className={panelTitle}>{zh ? "添加你自己的订阅试算" : "Add your own subscription"}</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder={zh ? "服务名称" : "Service name"}
                className="min-w-48 flex-1 rounded-md border border-line bg-paper px-3 py-2 text-sm text-ink" />
              <input value={monthly} onChange={(e) => setMonthly(e.target.value)} type="number" min={0} aria-label="$/mo"
                className="w-24 rounded-md border border-line bg-paper px-3 py-2 text-sm text-ink" />
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-md border border-line bg-paper px-3 py-2 text-sm text-ink">
                {["AI", "Docs", "Ops", "Infra", "Design", "Data", "Other"].map((c) => <option key={c}>{c}</option>)}
              </select>
              <button className={btn} onClick={addSub}>{zh ? "添加" : "Add"}</button>
            </div>
          </div>
        </section>

        <div className="space-y-6 lg:col-span-2">
          <section className={panel}>
            <h2 className={panelTitle}>{zh ? "节省时间线" : "Savings timeline"}</h2>
            <p className="mt-2 text-sm text-muted">
              {zh ? "一笔付款覆盖下个月；节省从到期后的月份开始计。停掉的订阅不会立刻省钱——它在续费日之后才开始省。"
                  : "A payment covers the following month; savings count from the month after it expires. Dropping a sub saves nothing today — it saves from its renewal date."}
            </p>
            <div className="mt-3 space-y-2">
              {[1, 3, 6, 12].map((m) => (
                <div key={m} className="flex items-center gap-3 text-sm">
                  <span className="w-20 text-muted">{m} {zh ? "个月" : m === 1 ? "month" : "months"}</span>
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-paper">
                    <div className="h-full bg-emerald-500" style={{ width: `${saveMonth ? Math.min(100, (saveMonth * m) / (saveMonth * 12) * 100) : 0}%` }} />
                  </div>
                  <span className="w-24 text-right font-semibold text-ink">${(saveMonth * m).toLocaleString()}</span>
                </div>
              ))}
            </div>
            {dropped.length === 0 && <p className="mt-3 text-sm text-muted">{zh ? "把任意订阅标为「停掉」，这里就会出现节省曲线。" : "Mark any subscription Drop and the savings curve appears here."}</p>}
          </section>

          <section className={panel}>
            <h2 className={panelTitle}>{zh ? "按类别支出（月付）" : "Spend by category (monthly)"}</h2>
            <div className="mt-3 space-y-2">
              {byCategory.map(([cat, v]) => (
                <div key={cat} className="flex items-center gap-3 text-sm">
                  <span className="w-16 text-muted">{cat}</span>
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-paper">
                    <div className="h-full bg-accent/70" style={{ width: `${(v / maxCat) * 100}%` }} />
                  </div>
                  <span className="w-20 text-right text-ink">${v.toFixed(0)}/mo</span>
                </div>
              ))}
            </div>
          </section>

          <section className={panel}>
            <h2 className={panelTitle}>{zh ? "审计规则" : "Audit rules"}</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
              <li>{zh ? "只算月付节省；年付单独列，永不混进月总额。" : "Monthly savings only; annual plans listed separately, never mixed into the monthly total."}</li>
              <li>{zh ? "一次性付款不是经常性节省。" : "One-off payments are not recurring savings."}</li>
              <li>{zh ? "30 天未使用 = 僵尸订阅，先审再续。" : "Unused for 30+ days = zombie subscription. Review before renewal."}</li>
              <li>{zh ? `当前：保留 ${kept.length} · 待审 ${review.length} · 停掉 ${dropped.length}。` : `Now: ${kept.length} keep · ${review.length} review · ${dropped.length} drop.`}</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
