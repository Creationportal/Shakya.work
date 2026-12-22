import type { ReactNode } from "react";
import Link from "next/link";
import PageIntro from "@/components/PageIntro";
import { getLang } from "@/lib/i18n/server";
import { pageMeta } from "@/lib/seo";
import article from "@/lib/research/langbot.json";

type Block = { type: string; text?: string; items?: string[] };

export async function generateMetadata() {
  const lang = await getLang();
  return pageMeta(lang, {
    title: {
      en: "The Bot That Never Sleeps (Almost) — a 24/7 Lark Bot with LangBot",
      zh: "永不睡觉的机器人（就快了）——用 LangBot 搭建 24/7 Lark 机器人",
    },
    description: {
      en: "How Shakya built a verified 24/7 Lark bot skeleton in an afternoon with self-hosted LangBot — skeleton first, secrets last, evidence at every batch.",
      zh: "Shakya 如何用自托管 LangBot 在一个下午搭出已验证的 24/7 Lark 机器人骨架——先骨架、后密钥，每一步都要证据。",
    },
  });
}

/** Minimal inline markdown: **bold**, *italic*, `code`, [text](url). */
function inline(text: string): ReactNode[] {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g).filter(Boolean);
  return parts.map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) return <Link key={i} href={link[2]} className="text-accent hover:underline">{link[1]}</Link>;
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i} className="font-semibold text-ink">{part.slice(2, -2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*")) return <em key={i}>{part.slice(1, -1)}</em>;
    if (part.startsWith("`") && part.endsWith("`")) return <code key={i} className="rounded bg-paper px-1 py-0.5 text-[0.9em]">{part.slice(1, -1)}</code>;
    return <span key={i}>{part}</span>;
  });
}

export default async function LangBotPage() {
  const lang = await getLang();
  const zh = lang === "zh";
  const blocks = (zh ? article.zh : article.en) as Block[];
  const title = blocks.find((b) => b.type === "title")?.text ?? "LangBot";
  const body = blocks.filter((b) => b.type !== "title");
  return (
    <div>
      <PageIntro
        eyebrow={zh ? "研究与出版 · 文章 · 2026-12-22" : "Research & Publications · Article · 22 Dec 2026"}
        title={title}
        description={zh ? "先骨架、后密钥：一个下午搭出已验证的 24/7 Lark 机器人骨架。" : "Skeleton first, secrets last: a verified 24/7 Lark bot skeleton in an afternoon."}
      />
      <section className="mx-auto max-w-3xl px-5 pb-20">
        <p className="mb-8 text-sm text-muted">
          {zh ? "Shakya · 2026-12-22" : "Shakya · 22 Dec 2026"}
          {" · "}
          <Link href="/research" className="text-accent hover:underline">
            {zh ? "← 返回研究与出版" : "← Back to Research & Publications"}
          </Link>
        </p>
        {body.map((b, i) => {
          if (b.type === "h2") return <h2 key={i} className="mt-10 text-lg font-semibold text-ink first:mt-0">{b.text}</h2>;
          if (b.type === "code") return <pre key={i} className="mt-4 overflow-x-auto rounded-lg border border-line bg-surface p-4 text-sm leading-relaxed text-ink">{b.text}</pre>;
          if (b.type === "list") return (
            <ul key={i} className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-muted">
              {(b.items ?? []).map((item, j) => <li key={j}>{inline(item)}</li>)}
            </ul>
          );
          return <p key={i} className="mt-4 leading-relaxed text-muted">{inline(b.text ?? "")}</p>;
        })}
      </section>
    </div>
  );
}
