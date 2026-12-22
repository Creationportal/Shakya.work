import Link from "next/link";
import PageIntro from "@/components/PageIntro";
import { getLang, translate } from "@/lib/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata() {
  const lang = await getLang();
  return pageMeta(lang, {
    title: { en: "Hub", zh: "聚合" },
    description: {
      en: "A centralized hub of Shakya.work — quick links to AI demos, projects, the agent simulator and contact.",
      zh: "Shakya.work 的聚合入口——快速访问 AI 演示、项目、智能体模拟器与联系页面。",
    },
  });
}


const LINKS = [
  { href: "/projects/teambot-simulator", en: "TeamBot Simulator", zh: "TeamBot 模拟器", bodyEn: "Live demo — simulated group chat classified into summary, to-dos and risks.", bodyZh: "在线演示 — 模拟群聊分类为摘要、待办与风险。" },
  { href: "/projects/tone-companion", en: "Mandarin Tone Companion", zh: "普通话声调伙伴", bodyEn: "Live demo — pitch-trace shadowing for Mandarin tones.", bodyZh: "在线演示 — 普通话声调的音高轨迹跟读。" },
  { href: "/projects/pinger-console", en: "Pinger Console", zh: "Pinger 控制台", bodyEn: "Architecture demo — virtual keys, budgets and reconciliation.", bodyZh: "架构演示 — 虚拟密钥、预算与对账。" },
  { href: "/projects/dsaver", en: "Dsaver", zh: "Dsaver", bodyEn: "Live demo — subscription audit with keep/review/drop decisions.", bodyZh: "在线演示 — 订阅审计与保留/复核/取消决策。" },
  { href: "/projects/shak-ai", en: "Shak.ai Playground", zh: "Shak.ai 演练场", bodyEn: "Live demo — Lark bot middleware pipeline, simulated step by step.", bodyZh: "在线演示 — 飞书机器人中间件流水线逐步模拟。" },
  { href: "/research", en: "Research & Publications", zh: "研究与出版物", bodyEn: "Reports, glossaries and curated reading.", bodyZh: "研究报告、术语表与精选阅读。" },
  { href: "/ailab", en: "AI Lab", zh: "AI 实验室", bodyEn: "AI projects, agents and live modules.", bodyZh: "AI 项目、智能体与在线模块。" },
  { href: "/projects", en: "All Projects", zh: "全部项目", bodyEn: "Every project card with its demo.", bodyZh: "全部项目卡片与对应演示。" },
  { href: "/contact", en: "Contact", zh: "联系", bodyEn: "Email, WeChat and a direct message form.", bodyZh: "邮箱、微信与留言表单。" },
  { href: "https://github.com/Creationportal", en: "GitHub — Creationportal", zh: "GitHub — Creationportal", bodyEn: "Public code and repositories.", bodyZh: "公开代码与仓库。" },
];

export default async function HubPage() {
  const lang = await getLang();
  const t = (k: string) => translate(k, lang);

  return (
    <div>
      <PageIntro
        eyebrow={t("hub.eyebrow")}
        title={t("hub.title")}
        description={t("hub.description")}
      />
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <p className="mb-6 text-sm text-muted">{t("hub.emptyBody")}</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel={l.href.startsWith("http") ? "noopener noreferrer" : undefined} className="group rounded-lg border border-line bg-surface p-6 transition-colors hover:border-accent">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-accent">{lang === "zh" ? l.zh : l.en}</h2>
              <p className="mt-2 text-sm text-muted">{lang === "zh" ? l.bodyZh : l.bodyEn}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
