"use client";

import { useState } from "react";

type Lang = "en" | "zh";

const PRESETS = [
  {
    q: "What is the meaning of work?",
    a: "Work is the riverbed, not the river. The tasks change every season; what endures is the shape they carve in you. Ask not only what your work produces, but what it is quietly producing in you — then choose the current worth being shaped by.",
  },
  {
    q: "Should I chase speed or depth?",
    a: "Speed is a horse; depth is the road. A fast horse on no road arrives nowhere beautifully. First find the direction that deserves years, then let speed serve it. As the old saying goes: slowly, slowly — but never backwards.",
  },
  {
    q: "Why do teams resist new tools?",
    a: "People do not resist tools; they resist the story the tool tells about them. A new system whispers, 'your old mastery no longer counts.' Give people authorship in the change, and the same tool becomes a mirror of their growth instead of a verdict on their past.",
  },
];

interface LogLine { step: string; detail: string; ms: number }

export default function ShakAiPlayground({ lang }: { lang: Lang }) {
  const zh = lang === "zh";
  const [question, setQuestion] = useState(PRESETS[0].q);
  const [reply, setReply] = useState("");
  const [log, setLog] = useState<LogLine[]>([]);
  const [busy, setBusy] = useState(false);
  const [count, setCount] = useState(0);

  function send() {
    if (busy || !question.trim()) return;
    setBusy(true); setReply(""); setLog([]);
    const preset = PRESETS.find((p) => p.q === question.trim());
    const answer = preset?.a ?? "A fine question — and like all fine questions, it contains its own seed. Sit with what you already know, name what you fear, and the next step usually introduces itself. (Simulated reply: the live bot answers through Gemini.)";
    const steps: LogLine[] = [
      { step: "POST /webhook", detail: "Lark message event received (im.message.receive_v1)", ms: 12 },
      { step: "Verify token", detail: "verification token matches; challenge handshake already done at setup", ms: 3 },
      { step: "Extract text", detail: `message_type=text · "${question.trim().slice(0, 48)}"`, ms: 2 },
      { step: "Gemini 1.5 Flash", detail: "philosophical-sage system prompt + user text", ms: 640 + Math.floor(Math.random() * 420) },
      { step: "Tenant token", detail: "tenant_access_token fetched from open.feishu.cn", ms: 180 },
      { step: "Send reply", detail: "message/v4/send → same Lark chat_id", ms: 210 },
    ];
    steps.forEach((s, i) => setTimeout(() => setLog((prev) => [...prev, s]), 260 * (i + 1)));
    setTimeout(() => { setReply(answer); setBusy(false); setCount((c) => c + 1); }, 260 * steps.length + 350);
  }

  const panel = "rounded-xl border border-line bg-surface p-4";
  const panelTitle = "text-xs font-semibold uppercase tracking-wider text-accent";

  return (
    <div className="mx-auto max-w-6xl px-5 pb-20">
      <div className="mb-4 flex flex-wrap gap-2">
        <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">{zh ? "模拟演示 · 无真实 Gemini 调用" : "Simulated playground · no live Gemini call"}</span>
        <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">Flask · Lark webhook · Gemini 1.5 Flash</span>
        <a href="https://github.com/Creationportal/Shak.ai" target="_blank" rel="noopener noreferrer" className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-accent hover:underline">GitHub: Creationportal/Shak.ai</a>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className={`${panel} lg:col-span-3`}>
          <h2 className={panelTitle}>{zh ? "在 Lark 里问 Shak.ai" : "Ask Shak.ai in Lark"}</h2>
          <div className="mt-3 space-y-3">
            <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-accent px-4 py-3 text-sm text-white">{question || "…"}</div>
            {busy && <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-line bg-paper px-4 py-3 text-sm text-muted">{zh ? "Shak.ai 正在思考…" : "Shak.ai is contemplating…"}</div>}
            {reply && (
              <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-line bg-paper px-4 py-3 text-sm leading-relaxed text-ink">
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-accent">Shak.ai · {zh ? "哲学智者" : "philosophical sage"}</span>
                {reply}
              </div>
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button key={p.q} onClick={() => setQuestion(p.q)} className="rounded-full border border-line bg-paper px-3 py-1.5 text-xs text-ink hover:opacity-80">{p.q}</button>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <input value={question} onChange={(e) => setQuestion(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()}
              className="min-w-0 flex-1 rounded-md border border-line bg-paper px-3 py-2 text-sm text-ink"
              placeholder={zh ? "问一个问题…" : "Ask a question…"} />
            <button onClick={send} disabled={busy} className="rounded-md bg-accent px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:opacity-90 disabled:opacity-50">
              {zh ? "发送" : "Send"}
            </button>
          </div>
          <p className="mt-3 text-xs text-muted">{zh ? `已模拟 ${count} 次往返。真实机器人通过环境变量读取密钥，代码中无硬编码密钥。` : `${count} simulated round-trip(s). The real bot reads every credential from environment variables — no secrets in code.`}</p>
        </section>

        <div className="space-y-6 lg:col-span-2">
          <section className={panel}>
            <h2 className={panelTitle}>{zh ? "中间件流水线" : "Middleware pipeline"}</h2>
            <ol className="mt-3 space-y-2 text-sm">
              {["Lark event → POST /webhook", "Challenge + verification-token check", "Extract text (non-text skipped)", "Gemini with sage system prompt", "Tenant token → reply to chat"].map((s, i) => (
                <li key={s} className="flex gap-3"><span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-accent/15 text-xs font-semibold text-accent">{i + 1}</span><span className="text-ink">{s}</span></li>
              ))}
            </ol>
          </section>
          <section className={panel}>
            <h2 className={panelTitle}>{zh ? "请求日志" : "Request log"}</h2>
            {log.length === 0
              ? <p className="mt-2 text-sm text-muted">{zh ? "发送一条消息，这里会逐行显示流水线。" : "Send a message and the pipeline logs here, step by step."}</p>
              : <ul className="mt-2 space-y-2 text-sm">{log.map((l) => (
                  <li key={l.step} className="flex justify-between gap-3 border-b border-line pb-2 last:border-0">
                    <span><span className="font-medium text-ink">{l.step}</span><span className="block text-xs text-muted">{l.detail}</span></span>
                    <span className="text-xs text-muted">{l.ms}ms</span>
                  </li>))}</ul>}
          </section>
          <section className={panel}>
            <h2 className={panelTitle}>{zh ? "设计说明" : "Design notes"}</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
              <li>{zh ? "单文件 Flask 服务，/health 健康检查，gunicorn 部署。" : "Single-file Flask service, /health endpoint, gunicorn deploy."}</li>
              <li>{zh ? "系统提示词把模型定为哲学智者：隐喻、思想家、反思，而非干巴巴的事实。" : "The system prompt casts the model as a philosophical sage: metaphor, thinkers, reflection — not dry facts."}</li>
              <li>{zh ? "诚实的局限：无对话记忆、无重试、错误直接回给用户——这是原型，不是生产系统。" : "Honest limits: no conversation memory, no retries, errors surface to the user — a prototype, not production."}</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
