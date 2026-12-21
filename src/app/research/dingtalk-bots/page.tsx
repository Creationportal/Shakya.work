import PageIntro from "@/components/PageIntro";
import { getLang } from "@/lib/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata() {
  const lang = await getLang();
  return pageMeta(lang, {
    title: { en: "DingTalk Group Bots: What Actually Works", zh: "钉钉群机器人：什么真正可行" },
    description: {
      en: "Research by Shakya (10 Dec 2026): which DingTalk robot type can receive and summarise group conversations, Stream vs HTTP callbacks, sessionWebhook expiry, interactive cards and quotas.",
      zh: "Shakya 的研究（2026-12-10）：哪种钉钉机器人能接收并总结群聊、Stream 与 HTTP 回调、sessionWebhook 过期、互动卡片与配额。",
    },
  });
}

const EN = [
  ["The verdict", "Use an Enterprise Internal App Bot in Stream mode, with proactive Server-API sends as fallback. Do not use a Custom webhook robot — it is push-only and cannot receive anything. The internal app bot is the only robot type that is two-way in groups: it replies when @-mentioned or DM'd."],
  ["The one design risk", "On the official evidence, the bot does not receive every un-mentioned group message — DingTalk forwards a message when a user @s the bot or DMs it. A passive recorder of all group traffic is not what the official bot path provides. Design around @-triggered summaries and periodic proactive summaries, or evaluate the personal-user event path with its identity and admin trade-offs. Decide this as a product question, not a coding detail."],
  ["Stream vs HTTP callback", "Stream mode opens an outbound long-lived connection from your server — no public URL, no TLS certificate, no firewall change — and is where the documentation has moved. HTTP mode needs a public HTTPS endpoint with timestamp/signature verification. Stream needs a persistent process, so host on an always-on container or VM, not serverless functions."],
  ["sessionWebhook: 90 minutes, not 2 hours", "The official example payload resolves this by arithmetic: expiry minus creation is 5,402,586 ms — 90.04 minutes. The 2-hour figure is the access-token TTL, a different credential. Treat sessionWebhook as a short-lived reply channel: reply promptly, never store it, fall back to the Server API for later sends."],
  ["Interactive cards are the reply surface", "For summaries, use a Card Platform template with streaming updates and buttons: send, then update by card instance id, with callbacks for button actions. Plain text is fine for alerts; cards are what make a summary feel like a product."],
  ["Quotas are the other hard limit", "Custom-webhook sends cap at 20/minute per group with a 10-minute throttle; Server-API calls have global and per-IP limits with multi-minute blocks; org call quotas strip messages when exceeded. Free/Standard OpenAPI totals conflict across secondary sources — check your own Developer Console before designing around a number."],
  ["Storage", "DingTalk AI Tables / Base can be the tracker ledger — structured, visible in DingTalk, API-accessible — with row caps by plan and 100-record batches. They cannot run code. The bot host and the ledger are separate decisions."],
  ["Method", "Researched 10 December 2026 against DingTalk's official help mirror (robot overview, receive/reply, message types, Stream push, frequency limits, interactive cards), verified live where possible, with conflicting secondary claims flagged rather than repeated."],
];
const ZH = [
  ["结论", "使用企业内部应用机器人 + Stream 模式，并以服务端 API 主动发送为兜底。不要用自定义 webhook 机器人——它只能推送，无法接收任何消息。内部应用机器人是唯一能在群里双向对话的机器人类型：被 @ 或私聊时回复。"],
  ["最大的设计风险", "官方证据表明，机器人不会收到群里所有未 @ 它的消息——用户 @ 机器人或私聊时，钉钉才转发。官方机器人路径不提供被动录制全部群聊。应围绕 @ 触发总结与定时主动总结来设计，或评估个人账号事件路径及其身份与管理员代价。这是产品决策，不是编码细节。"],
  ["Stream 与 HTTP 回调", "Stream 模式由你的服务器向外建立长连接——无需公网地址、TLS 证书或防火墙改动——文档也已转向它。HTTP 模式需要公网 HTTPS 端点并校验时间戳与签名。Stream 需要常驻进程，应部署在常开容器或虚拟机，而非无服务器函数。"],
  ["sessionWebhook：90 分钟，不是 2 小时", "官方示例载荷用算术解决了这个问题：过期时间减创建时间等于 5,402,586 毫秒——90.04 分钟。2 小时是 access token 的有效期，是另一个凭证。把 sessionWebhook 当作短命回复通道：及时回复、永不存储、后续发送走服务端 API。"],
  ["互动卡片是回复界面", "总结类回复应使用卡片平台模板，支持流式更新与按钮：先发送，再按卡片实例更新，按钮动作走回调。纯文本适合告警；卡片才让总结像产品。"],
  ["配额是另一道硬限制", "自定义 webhook 每群 20 条/分钟，超限限流 10 分钟；服务端 API 有全局与 IP 限流，超限封禁数分钟；组织调用配额超限会剥离消息。免费/标准版 OpenAPI 总量在二手来源中互相矛盾——设计前先查自己的开发者控制台。"],
  ["存储", "钉钉 AI 表格 / 多维表格可作追踪台账——结构化、在钉钉内可见、可 API 访问——行数按版本设限、批量 100 条。它们不能运行代码。机器人宿主与台账是两个独立决策。"],
  ["方法", "2026 年 12 月 10 日基于钉钉官方帮助镜像研究（机器人概览、接收/回复、消息类型、Stream 推送、频率限制、互动卡片），尽可能实时核实，矛盾的二手说法明确标注而非照抄。"],
];

export default async function DingTalkBotsPage() {
  const lang = await getLang();
  const zh = lang === "zh";
  const sections = zh ? ZH : EN;
  return (
    <div>
      <PageIntro eyebrow={zh ? "研究与出版 · 研究报告 · 2026-12-10" : "Research & Publications · Research report · 10 Dec 2026"}
        title={zh ? "钉钉群机器人：什么真正可行" : "DingTalk Group Bots: What Actually Works"}
        description={zh ? "为一个能总结、追踪、记录群聊的机器人做的平台研究——结论先行，证据在后。" : "Platform research for a bot that summarises, tracks and records group conversations — verdict first, evidence after."} />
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
