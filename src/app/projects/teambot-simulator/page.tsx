import Image from "next/image";
import PageIntro from "@/components/PageIntro";
import TeamBotSimulator from "@/components/projects/TeamBotSimulator";
import { getLang, translate } from "@/lib/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata() {
  const lang = await getLang();
  return pageMeta(lang, {
    title: { en: "TeamBot Simulator — Enterprise Team Assistant", zh: "TeamBot 模拟器 — 企业团队助手" },
    description: {
      en: "A safe, simulated demo of Shakya's production Lark team assistant: live message classification, summary, to-dos, risks, pipeline stage with cited evidence, and guardrails. Fictional data only.",
      zh: "Shakya 生产环境飞书团队助手的安全模拟演示：实时消息分类、摘要、待办、风险、带证据引用的阶段推进与护栏。全部为虚构数据。",
    },
  });
}

export default async function TeamBotSimulatorPage() {
  const lang = await getLang();
  const t = (k: string) => translate(k, lang);
  return (
    <div>
      <PageIntro
        eyebrow={t("projects.teambotEyebrow")}
        title={t("projects.teambotTitle")}
        description={t("projects.teambotIntro")}
      />
      <TeamBotSimulator lang={lang === "zh" ? "zh" : "en"} />
      <div className="mx-auto max-w-6xl px-5 pb-8">
        <Image src="/projects/teambot-simulator.svg" alt="TeamBot Simulator artwork — team messages sorted into summary, to-dos, risks and pipeline" width={1600} height={900} priority unoptimized className="aspect-[21/9] w-full rounded-xl border border-line object-cover" />
      </div>
    </div>
  );
}
