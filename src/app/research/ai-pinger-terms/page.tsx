import PageIntro from "@/components/PageIntro";
import TermExplorer from "@/components/research/TermExplorer";
import { getLang } from "@/lib/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata() {
  const lang = await getLang();
  return pageMeta(lang, {
    title: { en: "AI Pinger — 500 AI Terms", zh: "AI Pinger — 500 个 AI 术语" },
    description: {
      en: "Searchable bilingual AI glossary by Shakya: 500 terms, 18 categories, English, Chinese, pinyin and plain-English definitions.",
      zh: "Shakya 的可搜索双语 AI 术语表：500 个术语、18 个类别，含英文、中文、拼音与简明释义。",
    },
  });
}

export default async function TermsPage() {
  const lang = await getLang();
  const zh = lang === "zh";
  return (
    <div>
      <PageIntro eyebrow={zh ? "研究与出版 · 术语表" : "Research & Publications · Glossary"}
        title={zh ? "AI Pinger — 500 个 AI 术语" : "AI Pinger — 500 AI Terms"}
        description={zh ? "中高级术语，剔除过于基础的词条；最后 100 条全部是 AI 在各行业的应用。" : "Intermediate to advanced only — painfully basic terms removed; the final 100 are AI applied inside industries."} />
      <TermExplorer lang={zh ? "zh" : "en"} />
    </div>
  );
}
