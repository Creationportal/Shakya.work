import PageIntro from "@/components/PageIntro";
import { getLang } from "@/lib/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata() {
  const lang = await getLang();
  return pageMeta(lang, {
    title: { en: "How To Become a Forward-Deployed AI Engineer — Reading Notes", zh: "如何成为前线部署 AI 工程师 — 阅读笔记" },
    description: {
      en: "Shakya's reading notes on the Scaled Agents public field guide to forward-deployed AI engineering: governed enterprise delivery, discovery, evidence and handoff.",
      zh: "Shakya 对 Scaled Agents 前线部署 AI 工程公开指南的阅读笔记：受治理的企业交付、发现、证据与交接。",
    },
  });
}

const EN = [
  ["What this is", "A public field guide by Scaled Agents (v1.0.0, 1 July 2026, 39 pages), subtitled 'A Field Guide to Governed Enterprise AI Delivery'. I keep it here as curated reading with attribution — it is not my book, and I am not republishing its text. What follows is my own summary of why it earns a place on this site."],
  ["The core argument", "Forward-deployed work puts builders close to real enterprise workflows — owners, systems, data, exceptions, constraints, decisions. That proximity is the value, and also the risk when speed outruns accountability. The guide's answer is habits, not heroics: discovery before building, evidence before claims, governance as a delivery skill rather than paperwork after the fact."],
  ["What it covers", "The arc runs Discover → Design → Evidence → Review → Handoff → Transfer, with skills and governance woven through: workflow discovery, architecture discipline, security and privacy habits, and evidence practices that let a customer verify what was actually delivered. It is explicit about what it is not — no certification, no approval of a person or deployment, no guaranteed career outcome."],
  ["Why it matters to my work", "Most enterprise AI fails between pilot and production, in exactly the gap this role exists to close. Read alongside my TeamBot and agent work, it is the delivery discipline behind the demos: classify with confidence, advance stages only on cited evidence, keep humans as the confirming authority. The same rules, at book length."],
  ["How to get it", "It is published by Scaled Agents as a free public PDF (v1.0.0). Ask me through the contact page and I will point you to it — or search the exact title with the version number."],
];
const ZH = [
  ["这是什么", "Scaled Agents 的公开实地指南（v1.0.0，2026 年 7 月 1 日，39 页），副标题为《受治理的企业 AI 交付实地指南》。我把它作为精选读物放在这里并注明出处——它不是我的书，我也不会转载其原文。以下是我自己的摘要：它为何值得出现在这里。"],
  ["核心论点", "前线部署让构建者贴近真实的企业工作流——负责人、系统、数据、例外、约束、决策。这种贴近是价值所在，也是速度跑赢责任时的风险。指南的答案是习惯，而非英雄主义：先发现、后构建；先证据、后宣称；把治理当作交付技能，而非事后文书。"],
  ["内容覆盖", "主线是发现 → 设计 → 证据 → 审查 → 交接 → 转移，技能与治理贯穿其中：工作流发现、架构纪律、安全与隐私习惯，以及让客户能核实实际交付的证据实践。它明确声明自己不是什么——不认证、不批准任何人或部署、不保证职业结果。"],
  ["与我的工作的关系", "大多数企业 AI 死在试点与生产之间，正是这个角色要填补的鸿沟。与我的 TeamBot 和智能体工作对照读，它是演示背后的交付纪律：带置信度分类、仅凭引用证据推进阶段、让人类做确认权威。同样的规则，写成了一本书。"],
  ["如何获取", "Scaled Agents 以免费公开 PDF 发布（v1.0.0）。通过联系页问我，我会指给你——或用准确书名加版本号搜索。"],
];

export default async function FdePage() {
  const lang = await getLang();
  const zh = lang === "zh";
  const sections = zh ? ZH : EN;
  return (
    <div>
      <PageIntro eyebrow={zh ? "研究与出版 · 精选读物" : "Research & Publications · Curated reading"}
        title={zh ? "如何成为前线部署 AI 工程师" : "How To Become a Forward-Deployed AI Engineer"}
        description={zh ? "Scaled Agents 公开指南阅读笔记——注明出处，非本人著作。" : "Reading notes on the Scaled Agents public field guide — attributed, not my own book."} />
      <section className="mx-auto max-w-3xl px-5 pb-20">
        {sections.map(([h, b]) => (
          <article key={h} className="border-b border-line py-6 first:pt-0">
            <h2 className="text-lg font-semibold text-ink">{h}</h2>
            <p className="mt-2 leading-relaxed text-muted">{b}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
