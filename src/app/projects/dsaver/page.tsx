import Image from "next/image";
import PageIntro from "@/components/PageIntro";
import Dsaver from "@/components/projects/Dsaver";
import { getLang, translate } from "@/lib/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata() {
  const lang = await getLang();
  return pageMeta(lang, {
    title: { en: "Dsaver — Subscription Cost Audit", zh: "Dsaver — 订阅成本审计" },
    description: {
      en: "Interactive subscription audit by Shakya: keep, review or drop each service, find zombie subscriptions, and see monthly and annualised savings with honest counting rules. Sample data.",
      zh: "Shakya 的交互式订阅审计：逐项决定保留、待审或停掉，找出僵尸订阅，并以诚实的计数规则查看月度与年化节省。示例数据。",
    },
  });
}

export default async function DsaverPage() {
  const lang = await getLang();
  const t = (k: string) => translate(k, lang);
  return (
    <div>
      <PageIntro eyebrow={t("projects.dsaverEyebrow")} title={t("projects.dsaverTitle")} description={t("projects.dsaverIntro")} />
      <Dsaver lang={lang === "zh" ? "zh" : "en"} />
      <div className="mx-auto max-w-6xl px-5 pb-8">
        <Image src="/projects/dsaver.svg" alt="Dsaver artwork — subscription cards sorted into keep, review and drop beside a savings curve" width={1600} height={900} priority unoptimized className="aspect-[21/9] w-full rounded-xl border border-line object-cover" />
      </div>
    </div>
  );
}
