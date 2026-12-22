import Link from "next/link";
import Image from "next/image";
import PageIntro from "@/components/PageIntro";
import SimulatorPreview from "@/components/agents/simulation/SimulatorPreview";
import { getLang, translate } from "@/lib/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata() {
  const lang = await getLang();
  return pageMeta(lang, {
    title: { en: "Ideas — Product Concepts & Prototypes", zh: "创意 — 产品概念与原型" },
    description: {
      en: "A working notebook of product concepts and prototypes from Shakya — simulations, trading ideas and early experiments.",
      zh: "Shakya 的产品概念与原型工作笔记——模拟、交易想法与早期实验。",
    },
  });
}

export default async function IdeasPage() {
  const lang = await getLang();
  const t = (k: string) => translate(k, lang);

  const IDEAS = [
    {
      key: "simulation",
      href: "/ailab/simulation",
      title: t("ideas.simulationTitle"),
      body: t("ideas.simulationBody"),
      label: t("ideas.simulationLabel"),
      preview: <SimulatorPreview className="h-full w-full" />,
    },
    {
      key: "trading",
      href: "/trading",
      title: t("ideas.tradingTitle"),
      body: t("ideas.tradingBody"),
      label: t("ideas.tradingLabel"),
      preview: (
        <div className="relative h-full w-full">
          <Image
            src="/projects/unified-trading-analysis.png"
            alt={t("ideas.tradingTitle")}
            fill
            sizes="(min-width: 1024px) 30vw, 100vw"
            className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      ),
    },
    {
      key: "agentflow",
      href: "/ideas/agent-operation-flow",
      title: t("ideas.agentFlowTitle"),
      body: t("ideas.agentFlowBody"),
      label: t("ideas.agentFlowLabel"),
      preview: (
        <div className="relative h-full w-full">
          <Image
            src="/agent-operation-flow/screenshot.png"
            alt={t("ideas.agentFlowTitle")}
            fill
            sizes="(min-width: 1024px) 30vw, 100vw"
            className="object-cover object-top"
          />
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageIntro
        eyebrow={t("ideas.eyebrow")}
        title={t("ideas.title")}
        description={t("ideas.description")}
      />
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {IDEAS.map((idea) => (
            <Link
              key={idea.key}
              href={idea.href}
              className="group relative flex flex-col overflow-hidden rounded-lg border border-line bg-surface p-0 transition-colors hover:border-accent"
            >
              {idea.preview && (
                <div className="aspect-[3/2] w-full overflow-hidden border-b border-line bg-paper">
                  {idea.preview}
                </div>
              )}
              <div className="flex flex-1 flex-col p-6">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-accent">
                  {idea.label}
                </span>
                <h2 className="mt-2 text-base font-semibold text-ink">
                  {idea.title}
                </h2>
                <p className="mt-2 flex-1 text-sm text-muted">{idea.body}</p>
                <span className="mt-4 inline-block text-sm text-accent group-hover:underline">
                  {t("ailab.open")} →
                </span>
              </div>
            </Link>
          ))}
          <Link href="/research" className="group flex flex-col justify-center rounded-lg border border-line bg-surface p-6 text-center text-sm transition-colors hover:border-accent">
            <p className="font-medium text-ink">{t("ideas.moreSoon")} →</p>
            <p className="mt-2 text-muted">{t("ideas.blogBody")}</p>
          </Link>
        </div>
      </section>

      {/* Research & Publications — replaces the old blog */}
      <section className="mx-auto max-w-6xl px-5 pb-24">
        <h2 className="text-lg font-semibold tracking-tight text-ink">{t("ideas.blogTitle")}</h2>
        <p className="mt-2 text-sm text-muted">{t("ideas.blogBody")}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              href: "/research/dingtalk-bots", kind: t("ideas.blogArticle"), date: "2026-12-10",
              title: lang === "zh" ? "钉钉群机器人：什么真正可行" : "DingTalk Group Bots: What Actually Works",
              body: lang === "zh" ? "哪种机器人能接收并总结群聊、Stream 与 HTTP、90 分钟 sessionWebhook、卡片与配额。" : "Which robot type can receive and summarise group chats — Stream vs HTTP, the 90-minute sessionWebhook, cards and quotas.",
            },
            {
              href: "/research/ai-pinger-terms", kind: t("ideas.blogNews"), date: "2026-11-20",
              title: lang === "zh" ? "AI Pinger — 500 个 AI 术语" : "AI Pinger — 500 AI Terms",
              body: lang === "zh" ? "可搜索双语术语表：18 个类别，英文、中文、拼音与简明释义。" : "Searchable bilingual glossary: 18 categories, English, Chinese, pinyin, plain-English definitions.",
            },
            {
              href: "/research/fde-field-guide", kind: t("ideas.blogNews"), date: "2026-07-01",
              title: lang === "zh" ? "如何成为前线部署 AI 工程师" : "How To Become a Forward-Deployed AI Engineer",
              body: lang === "zh" ? "Scaled Agents 公开指南阅读笔记——精选并注明出处。" : "Reading notes on the Scaled Agents public field guide — curated and attributed.",
            },
          ].map((post) => (
            <Link key={post.href} href={post.href} className="group flex flex-col rounded-lg border border-line bg-surface p-6 transition-colors hover:border-accent">
              <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-accent">
                {post.kind}
                <span className="font-normal normal-case tracking-normal text-muted">· {post.date}</span>
              </span>
              <h3 className="mt-2 text-base font-semibold leading-snug text-ink">{post.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{post.body}</p>
              <span className="mt-4 inline-block text-sm text-accent group-hover:underline">{t("ailab.open")} →</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
