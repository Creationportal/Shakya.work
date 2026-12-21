import Image from "next/image";
import PageIntro from "@/components/PageIntro";
import PingerConsole from "@/components/projects/PingerConsole";
import { getLang, translate } from "@/lib/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata() {
  const lang = await getLang();
  return pageMeta(lang, {
    title: { en: "Pinger Console — Multi-User LLM API Platform", zh: "Pinger 控制台 — 多用户 LLM API 平台" },
    description: {
      en: "Simulated console for Shakya's Pinger platform design: per-customer virtual keys, budgets, model permissions, suspend/revoke, and reconciliation against the upstream bill. Fictional data; platform not launched.",
      zh: "Shakya 的 Pinger 平台设计模拟控制台：客户虚拟密钥、预算、模型权限、暂停/吊销，以及与上游账单的对账。虚构数据；平台尚未上线。",
    },
  });
}

export default async function PingerConsolePage() {
  const lang = await getLang();
  const t = (k: string) => translate(k, lang);
  return (
    <div>
      <PageIntro eyebrow={t("projects.pingerEyebrow")} title={t("projects.pingerTitle")} description={t("projects.pingerIntro")} />
      <PingerConsole lang={lang === "zh" ? "zh" : "en"} />
      <div className="mx-auto max-w-6xl px-5 pb-8">
        <Image src="/projects/pinger-console.svg" alt="Pinger Console artwork — customer virtual keys routed through a secure gateway to AI models" width={1600} height={900} priority unoptimized className="aspect-[21/9] w-full rounded-xl border border-line object-cover" />
      </div>
    </div>
  );
}
