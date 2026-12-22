import Link from "next/link";
import PageIntro from "@/components/PageIntro";
import { getLang } from "@/lib/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata() {
  const lang = await getLang();
  return pageMeta(lang, {
    title: { en: "Research & Publications", zh: "研究与出版" },
    description: {
      en: "Research and publications by Shakya — DingTalk bot platform research, the AI Pinger 500-term glossary, and curated field guides on forward-deployed AI engineering.",
      zh: "Shakya 的研究与出版——钉钉机器人平台研究、AI Pinger 500 术语表，以及前线部署 AI 工程精选读物。",
    },
  });
}

const ITEMS = [
  {
    href: "/research/langbot-24-7", kind: { en: "Article", zh: "文章" }, date: "2026-12-22",
    title: { en: "The Bot That Never Sleeps (Almost)", zh: "永不睡觉的机器人（就快了）" },
    body: {
      en: "Building a 24/7 Lark bot with self-hosted LangBot — a verified skeleton in an afternoon, secrets deferred until the system is proven, evidence at every batch.",
      zh: "用自托管 LangBot 搭建 24/7 Lark 机器人——一个下午搭出已验证的骨架，密钥推迟到系统被证明之后，每一步都要证据。",
    },
  },
  {
    href: "/research/dingtalk-bots", kind: { en: "Research report", zh: "研究报告" }, date: "2026-12-10",
    title: { en: "DingTalk Group Bots: What Actually Works", zh: "钉钉群机器人：什么真正可行" },
    body: {
      en: "Which robot type can receive, summarise and track group conversations — Stream vs HTTP callbacks, the 90-minute sessionWebhook, interactive cards, quotas, and the one design risk most teams miss.",
      zh: "哪种机器人能接收、总结并追踪群聊——Stream 与 HTTP 回调、90 分钟 sessionWebhook、互动卡片、配额，以及大多数团队忽略的设计风险。",
    },
  },
  {
    href: "/research/ai-pinger-terms", kind: { en: "Publication · glossary", zh: "出版 · 术语表" }, date: "2026-11-20",
    title: { en: "AI Pinger — 500 AI Terms", zh: "AI Pinger — 500 个 AI 术语" },
    body: {
      en: "A searchable bilingual glossary: 500 intermediate-to-advanced AI terms in 18 categories, each with Chinese, pinyin and a plain-English definition. Also a 31-page A4 print edition.",
      zh: "可搜索的双语术语表：18 个类别、500 个中高级 AI 术语，每条含中文、拼音与简明英文释义。另有 31 页 A4 打印版。",
    },
  },
  {
    href: "/research/fde-field-guide", kind: { en: "Curated reading", zh: "精选读物" }, date: "2026-07-01",
    title: { en: "How To Become a Forward-Deployed AI Engineer", zh: "如何成为前线部署 AI 工程师" },
    body: {
      en: "The Scaled Agents public field guide (v1.0.0, 39 pages) on governed enterprise AI delivery — what it argues, why it matters, and how I read it. Curated and attributed, not my own book.",
      zh: "Scaled Agents 公开版实地指南（v1.0.0，39 页）——受治理的企业 AI 交付。它讲什么、为何重要、我如何读它。精选并注明出处，非本人著作。",
    },
  },
];

export default async function ResearchPage() {
  const lang = await getLang();
  const zh = lang === "zh";
  return (
    <div>
      <PageIntro
        eyebrow={zh ? "研究与出版" : "Research & Publications"}
        title={zh ? "研究与出版" : "Research & Publications"}
        description={zh ? "我做过的研究、编过的术语表，以及值得一读的精选读物——注明出处，诚实标注。" : "Research I have done, glossaries I have built, and reading worth your time — attributed honestly."}
      />
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ITEMS.map((it) => (
            <Link key={it.href} href={it.href} className="group flex flex-col rounded-xl border border-line bg-surface p-6 transition-colors hover:border-accent">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-accent">{it.kind[lang]} · {it.date}</span>
              <h2 className="mt-2 text-base font-semibold leading-snug text-ink">{it.title[lang]}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{it.body[lang]}</p>
              <span className="mt-4 text-sm text-accent group-hover:underline">{zh ? "阅读" : "Read"} →</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
