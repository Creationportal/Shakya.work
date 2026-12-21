"use client";

import { useMemo, useState } from "react";
import terms from "@/lib/research/terms.json";

type Term = { n: number; en: string; zh: string; py: string; desc: string; cat: string };
const ALL = terms as Term[];
const CATS = [...new Set(ALL.map((t) => t.cat))];

export default function TermExplorer({ lang }: { lang: "en" | "zh" }) {
  const zh = lang === "zh";
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [shown, setShown] = useState(60);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return ALL.filter((t) =>
      (!cat || t.cat === cat) &&
      (!needle || t.en.toLowerCase().includes(needle) || t.zh.includes(needle) || t.py.toLowerCase().includes(needle) || t.desc.toLowerCase().includes(needle)));
  }, [q, cat]);

  return (
    <div className="mx-auto max-w-6xl px-5 pb-20">
      <div className="mb-4 flex flex-wrap gap-2">
        <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">{zh ? "500 个术语 · 18 个类别" : "500 terms · 18 categories"}</span>
        <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">{zh ? "英文 / 中文 / 拼音 / 简明释义" : "English / Chinese / pinyin / plain-English definition"}</span>
        <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">{zh ? "另有 31 页 A4 打印版（2026-11-20）" : "Also a 31-page A4 print edition (20 Nov 2026)"}</span>
      </div>

      <div className="flex flex-wrap gap-2">
        <input value={q} onChange={(e) => { setQ(e.target.value); setShown(60); }}
          placeholder={zh ? "搜索术语、英文、中文或拼音…" : "Search terms in English, Chinese or pinyin…"}
          className="min-w-64 flex-1 rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink" />
        <select value={cat} onChange={(e) => { setCat(e.target.value); setShown(60); }}
          className="max-w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink">
          <option value="">{zh ? "全部类别" : "All categories"}</option>
          {CATS.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <p className="mt-3 text-sm text-muted">{filtered.length} {zh ? "个术语" : "terms"}{cat ? ` · ${cat}` : ""}</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.slice(0, shown).map((t) => (
          <article key={t.n} className="rounded-xl border border-line bg-surface p-4">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-semibold text-ink">{t.en}</h3>
              <span className="text-xs text-muted">#{t.n}</span>
            </div>
            <p className="mt-1 text-sm text-accent">{t.zh} · {t.py}</p>
            <p className="mt-2 text-sm text-muted">{t.desc}</p>
            <p className="mt-3 text-[10px] font-semibold uppercase tracking-wider text-muted">{t.cat}</p>
          </article>
        ))}
      </div>
      {filtered.length === 0 && <p className="mt-6 text-sm text-muted">{zh ? "没有匹配的术语。" : "No terms match that search."}</p>}
      {shown < filtered.length && (
        <button onClick={() => setShown((n) => n + 90)}
          className="mt-6 rounded-md bg-accent px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:opacity-90">
          {zh ? "显示更多" : "Show more"}
        </button>
      )}
    </div>
  );
}
