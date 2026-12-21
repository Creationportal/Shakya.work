import Image from "next/image";
import PageIntro from "@/components/PageIntro";
import ToneCompanion from "@/components/projects/ToneCompanion";
import { getLang, translate } from "@/lib/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata() {
  const lang = await getLang();
  return pageMeta(lang, {
    title: { en: "Mandarin Tone Companion — Pitch-Trace Shadowing", zh: "普通话声调伙伴 — 音高轨迹跟读" },
    description: {
      en: "Speak Mandarin and see your pitch curve drawn over the target tone contour, scored per drill. Built on Shakya's tone dataset: 474 syllables, 500 tone-pair drills, 125k pinyin lexicon. Audio stays on your device.",
      zh: "说普通话，看你的音高曲线叠在目标声调曲线上并逐题评分。基于 Shakya 的声调数据集：474 音节、500 声调搭配练习、12.5 万拼音词库。音频只留在你的设备上。",
    },
  });
}

export default async function ToneCompanionPage() {
  const lang = await getLang();
  const t = (k: string) => translate(k, lang);
  return (
    <div>
      <PageIntro
        eyebrow={t("projects.toneEyebrow")}
        title={t("projects.toneTitle")}
        description={t("projects.toneIntro")}
      />
      <ToneCompanion lang={lang === "zh" ? "zh" : "en"} />
      <div className="mx-auto max-w-6xl px-5 pb-8">
        <Image src="/projects/tone-companion.svg" alt="Mandarin Tone Companion artwork — four glowing tone pitch curves and a microphone" width={1600} height={900} priority unoptimized className="aspect-[21/9] w-full rounded-xl border border-line object-cover" />
      </div>
    </div>
  );
}
