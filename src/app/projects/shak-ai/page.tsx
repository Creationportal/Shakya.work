import PageIntro from "@/components/PageIntro";
import ShakAiPlayground from "@/components/projects/ShakAiPlayground";
import { getLang, translate } from "@/lib/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata() {
  const lang = await getLang();
  return pageMeta(lang, {
    title: { en: "Shak.ai — Lark Bot Middleware for Gemini", zh: "Shak.ai — Lark 机器人 Gemini 中间件" },
    description: {
      en: "Playground for Shakya's Shak.ai: a Flask webhook that takes Lark messages, answers through Gemini as a philosophical sage, and replies in chat. Simulated, with the real pipeline logged step by step.",
      zh: "Shakya 的 Shak.ai 演示：Flask webhook 接收 Lark 消息，经 Gemini 以哲学智者身份作答并回覆群聊。模拟运行，真实流水线逐步记录。",
    },
  });
}

export default async function ShakAiPage() {
  const lang = await getLang();
  const t = (k: string) => translate(k, lang);
  return (
    <div>
      <PageIntro eyebrow={t("projects.shakaiEyebrow")} title={t("projects.shakaiTitle")} description={t("projects.shakaiIntro")} />
      <ShakAiPlayground lang={lang === "zh" ? "zh" : "en"} />
    </div>
  );
}
