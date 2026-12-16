"use client";

import { useMemo, useState } from "react";

type Lang = "en" | "zh";
type Status = "active" | "suspended" | "revoked";

interface Customer {
  id: string;
  name: string;
  key: string;
  status: Status;
  budget: number;
  used: number;
  requests: number;
  tokens: number; // millions
  models: string[];
}

const MODELS = [
  { id: "model-pro", label: "Model Pro", price: 8.0, latency: 820 },
  { id: "model-fast", label: "Model Fast", price: 1.2, latency: 240 },
  { id: "model-reason", label: "Model Reason", price: 14.0, latency: 2100 },
  { id: "model-embed", label: "Model Embed", price: 0.3, latency: 90 },
];

const INITIAL: Customer[] = [
  { id: "c1", name: "Acme Studio (sample)", key: "sk-pinger-••••4f2a", status: "active", budget: 500, used: 312.4, requests: 18420, tokens: 41.2, models: ["model-pro", "model-fast"] },
  { id: "c2", name: "Northwind Labs (sample)", key: "sk-pinger-••••91bc", status: "active", budget: 1000, used: 864.9, requests: 52910, tokens: 118.7, models: ["model-pro", "model-reason", "model-embed"] },
  { id: "c3", name: "Kite Education (sample)", key: "sk-pinger-••••07d3", status: "active", budget: 200, used: 196.2, requests: 9210, tokens: 12.4, models: ["model-fast"] },
  { id: "c4", name: "Harbor Health (sample)", key: "sk-pinger-••••c811", status: "suspended", budget: 750, used: 402.0, requests: 22140, tokens: 55.9, models: ["model-pro", "model-embed"] },
];

const DAILY = [42, 55, 48, 71, 66, 38, 34, 59, 74, 81, 69, 77, 63, 88];

export default function PingerConsole({ lang }: { lang: Lang }) {
  const zh = lang === "zh";
  const [customers, setCustomers] = useState<Customer[]>(INITIAL);
  const [selected, setSelected] = useState("c2");
  const [model, setModel] = useState("model-pro");
  const [simTokens, setSimTokens] = useState(2.5);
  const [log, setLog] = useState<string[]>([]);
  const [upstream, setUpstream] = useState(1512.75);

  const customer = customers.find((c) => c.id === selected) ?? customers[0];
  const modelInfo = MODELS.find((m) => m.id === model) ?? MODELS[0];
  const estCost = simTokens * modelInfo.price;
  const totals = useMemo(() => ({
    used: customers.reduce((a, c) => a + c.used, 0),
    budget: customers.reduce((a, c) => a + c.budget, 0),
    requests: customers.reduce((a, c) => a + c.requests, 0),
    tokens: customers.reduce((a, c) => a + c.tokens, 0),
  }), [customers]);
  const drift = upstream - totals.used;
  const maxDaily = Math.max(...DAILY);

  function act(id: string, status: Status) {
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    const c = customers.find((x) => x.id === id);
    setLog((l) => [`${new Date().toLocaleTimeString()} — ${c?.name}: ${status}`, ...l].slice(0, 6));
  }

  function simulateCall() {
    if (customer.status !== "active") {
      setLog((l) => [`${zh ? "拒绝" : "Rejected"} — ${customer.name}: ${customer.status}`, ...l].slice(0, 6));
      return;
    }
    if (!customer.models.includes(model)) {
      setLog((l) => [`${zh ? "拒绝：该密钥无此模型权限" : "Rejected: model not allowed for this key"} — ${modelInfo.label}`, ...l].slice(0, 6));
      return;
    }
    if (customer.used + estCost > customer.budget) {
      setLog((l) => [`${zh ? "拒绝：超出预算上限" : "Rejected: budget cap reached"} — ${customer.name} ($${customer.used.toFixed(2)}/$${customer.budget})`, ...l].slice(0, 6));
      return;
    }
    setCustomers((prev) => prev.map((c) => c.id === customer.id
      ? { ...c, used: +(c.used + estCost).toFixed(2), requests: c.requests + 1, tokens: +(c.tokens + simTokens).toFixed(1) }
      : c));
    setLog((l) => [`200 OK — ${modelInfo.label} · ${simTokens}M tokens · $${estCost.toFixed(2)} · ${modelInfo.latency}ms`, ...l].slice(0, 6));
  }

  function rotateKey(id: string) {
    const suffix = Math.random().toString(16).slice(2, 6);
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, key: `sk-pinger-••••${suffix}`, status: "active" } : c)));
    setLog((l) => [`${zh ? "密钥已轮换，旧密钥立即失效" : "Key rotated — old key invalid immediately"} — ••••${suffix}`, ...l].slice(0, 6));
  }

  const btn = "rounded-md bg-accent px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-opacity hover:opacity-90 disabled:opacity-40";
  const ghost = "rounded-md border border-line bg-surface px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-ink transition-opacity hover:opacity-80 disabled:opacity-40";
  const panel = "rounded-xl border border-line bg-surface p-4";
  const panelTitle = "text-xs font-semibold uppercase tracking-wider text-accent";
  const statusCls: Record<Status, string> = {
    active: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    suspended: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    revoked: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
  };

  return (
    <div className="mx-auto max-w-6xl px-5 pb-20">
      <div className="mb-4 flex flex-wrap gap-2">
        <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">{zh ? "模拟控制台 · 虚构客户与用量" : "Simulated console · fictional customers and usage"}</span>
        <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">{zh ? "架构演示 — 平台尚未上线" : "Architecture demo — platform not launched"}</span>
        <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">{zh ? "上游密钥只在服务端，永不下发" : "Upstream keys server-side only, never distributed"}</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: zh ? "本月用量成本" : "Usage cost (month)", value: `$${totals.used.toFixed(2)}` },
          { label: zh ? "预算总额" : "Total budget", value: `$${totals.budget.toLocaleString()}` },
          { label: zh ? "请求数" : "Requests", value: totals.requests.toLocaleString() },
          { label: zh ? "Token（百万）" : "Tokens (millions)", value: totals.tokens.toFixed(1) },
        ].map((k) => (
          <div key={k.label} className={panel}>
            <div className="text-xs uppercase tracking-wider text-muted">{k.label}</div>
            <div className="mt-1 text-2xl font-semibold text-ink">{k.value}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className={`${panel} lg:col-span-3`}>
          <h2 className={panelTitle}>{zh ? "客户与虚拟密钥" : "Customers & virtual keys"}</h2>
          <div className="mt-3 space-y-3">
            {customers.map((c) => {
              const pct = Math.min(100, (c.used / c.budget) * 100);
              return (
                <div key={c.id} className={`rounded-lg border p-3 ${c.id === selected ? "border-accent" : "border-line"} bg-paper`}>
                  <button className="w-full text-left" onClick={() => setSelected(c.id)}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-ink">{c.name}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${statusCls[c.status]}`}>{c.status}</span>
                      <code className="text-xs text-muted">{c.key}</code>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface">
                      <div className={`h-full ${pct > 90 ? "bg-rose-500" : pct > 70 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${pct}%` }} />
                    </div>
                    <div className="mt-1 flex justify-between text-xs text-muted">
                      <span>${c.used.toFixed(2)} / ${c.budget} · {pct.toFixed(0)}%</span>
                      <span>{c.requests.toLocaleString()} req · {c.tokens.toFixed(1)}M tok · {c.models.map((m) => MODELS.find((x) => x.id === m)?.label).join(", ")}</span>
                    </div>
                  </button>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {c.status === "active" && <button className={ghost} onClick={() => act(c.id, "suspended")}>{zh ? "暂停" : "Suspend"}</button>}
                    {c.status === "suspended" && <button className={ghost} onClick={() => act(c.id, "active")}>{zh ? "恢复" : "Resume"}</button>}
                    {c.status !== "revoked" && <button className={ghost} onClick={() => act(c.id, "revoked")}>{zh ? "吊销" : "Revoke"}</button>}
                    <button className={ghost} onClick={() => rotateKey(c.id)}>{zh ? "轮换密钥" : "Rotate key"}</button>
                    <label className="flex items-center gap-1 text-xs text-muted">
                      {zh ? "预算 $" : "Budget $"}
                      <input type="number" value={c.budget} min={0} step={50}
                        onChange={(e) => setCustomers((prev) => prev.map((x) => x.id === c.id ? { ...x, budget: Math.max(0, Number(e.target.value) || 0) } : x))}
                        className="w-20 rounded border border-line bg-surface px-2 py-1 text-xs text-ink" />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>

          <h3 className={`${panelTitle} mt-6`}>{zh ? "近 14 天用量" : "Usage, last 14 days"}</h3>
          <div className="mt-3 flex h-28 items-end gap-1.5">
            {DAILY.map((v, i) => (
              <div key={i} className="flex-1 rounded-t bg-accent/70" style={{ height: `${(v / maxDaily) * 100}%` }} title={`$${v}`} />
            ))}
          </div>
        </section>

        <div className="space-y-6 lg:col-span-2">
          <section className={panel}>
            <h2 className={panelTitle}>{zh ? "模拟 API 调用" : "Simulate an API call"}</h2>
            <p className="mt-2 text-sm text-muted">{zh ? "以所选客户的虚拟密钥发起调用，系统依次校验状态、模型权限与预算。" : "Call as the selected customer's virtual key. The gateway checks status, model permission, then budget — in that order."}</p>
            <label className="mt-3 block text-xs uppercase tracking-wider text-muted">{zh ? "客户" : "Customer"}</label>
            <select value={selected} onChange={(e) => setSelected(e.target.value)} className="mt-1 w-full rounded-md border border-line bg-paper px-3 py-2 text-sm text-ink">
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.status}</option>)}
            </select>
            <label className="mt-3 block text-xs uppercase tracking-wider text-muted">{zh ? "模型" : "Model"}</label>
            <select value={model} onChange={(e) => setModel(e.target.value)} className="mt-1 w-full rounded-md border border-line bg-paper px-3 py-2 text-sm text-ink">
              {MODELS.map((m) => <option key={m.id} value={m.id}>{m.label} — ${m.price}/M tok · ~{m.latency}ms</option>)}
            </select>
            <label className="mt-3 block text-xs uppercase tracking-wider text-muted">
              {zh ? "Token 量（百万）" : "Tokens (millions)"}: {simTokens.toFixed(1)} · {zh ? "预估" : "est."} ${estCost.toFixed(2)}
            </label>
            <input type="range" min={0.1} max={20} step={0.1} value={simTokens} onChange={(e) => setSimTokens(Number(e.target.value))} className="mt-1 w-full" />
            <button className={`${btn} mt-3`} onClick={simulateCall}>{zh ? "发起调用" : "Send call"}</button>
            {log.length > 0 && (
              <ul className="mt-4 space-y-1 border-t border-line pt-3 font-mono text-xs text-muted">
                {log.map((l, i) => <li key={i}>{l}</li>)}
              </ul>
            )}
          </section>

          <section className={panel}>
            <h2 className={panelTitle}>{zh ? "对账" : "Reconciliation"}</h2>
            <p className="mt-2 text-sm text-muted">
              {zh ? "网关成本是估算值，必须与上游账单对账。调整上游账单，看差异如何被标记而不是被掩盖。"
                  : "Gateway cost is an estimate and must reconcile against the upstream bill. Adjust the upstream bill and watch drift get flagged, not hidden."}
            </p>
            <label className="mt-3 block text-xs uppercase tracking-wider text-muted">{zh ? "上游账单 $" : "Upstream bill $"}</label>
            <input type="number" value={upstream} step={10} onChange={(e) => setUpstream(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-md border border-line bg-paper px-3 py-2 text-sm text-ink" />
            <div className="mt-3 space-y-1 text-sm text-ink">
              <div className="flex justify-between"><span className="text-muted">{zh ? "网关估算" : "Gateway estimate"}</span><span>${totals.used.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-muted">{zh ? "上游账单" : "Upstream bill"}</span><span>${upstream.toFixed(2)}</span></div>
              <div className="flex justify-between font-semibold">
                <span>{zh ? "差异" : "Drift"}</span>
                <span className={Math.abs(drift) > 25 ? "text-rose-600" : "text-emerald-600"}>
                  {drift >= 0 ? "+" : ""}${drift.toFixed(2)} {Math.abs(drift) > 25 ? (zh ? "· 需调查" : "· investigate") : (zh ? "· 在容差内" : "· within tolerance")}
                </span>
              </div>
            </div>
          </section>

          <section className={panel}>
            <h2 className={panelTitle}>{zh ? "设计原则" : "Design principles"}</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
              <li>{zh ? "每位客户独立登录、独立虚拟密钥、独立预算，严格隔离。" : "Own login, own virtual key, own budget per customer — strict isolation."}</li>
              <li>{zh ? "上游密钥只在服务端，永不下发给客户。" : "Upstream keys stay server-side, never distributed."}</li>
              <li>{zh ? "暂停与吊销立即生效；轮换使旧密钥立刻失效。" : "Suspend and revoke take effect immediately; rotation kills the old key at once."}</li>
              <li>{zh ? "成本是估算，对账是制度。" : "Cost is an estimate; reconciliation is the system."}</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
