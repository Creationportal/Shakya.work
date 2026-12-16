"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Lang = "en" | "zh";
type Kind = "decision" | "todo" | "risk" | "update" | "question" | "chatter";

interface Msg {
  from: string;
  role: string;
  text: string;
  kind: Kind;
  confidence: number;
  mention?: boolean;
  todo?: { title: string; owner: string; due: string; confirmed: boolean };
  risk?: string;
  stageEvidence?: { stage: string; score: number; note: string };
}

interface Scenario {
  id: string;
  name: string;
  nameZh: string;
  stage: string;
  summary: string;
  summaryZh: string;
  messages: Msg[];
}

const SCENARIOS: Scenario[] = [
  {
    id: "launch",
    name: "Product Launch — Sample Group",
    nameZh: "产品发布 — 示例群",
    stage: "Build",
    summary: "Launch build is on track; pricing page and partner review are the open items.",
    summaryZh: "发布版本推进顺利；定价页与合作方评审是当前未决事项。",
    messages: [
      { from: "Maya", role: "PM", text: "Morning all — launch date stays the 28th. Scope is frozen as of today.", kind: "decision", confidence: 0.96 },
      { from: "Leo", role: "Eng", text: "API freeze is done. Two endpoints still need rate-limit tests.", kind: "update", confidence: 0.91 },
      { from: "Maya", role: "PM", text: "@TeamBot todo: Leo to finish rate-limit tests by Thursday.", kind: "todo", confidence: 0.98, mention: true, todo: { title: "Finish rate-limit tests", owner: "Leo", due: "Thu", confirmed: true } },
      { from: "Ana", role: "Design", text: "Pricing page copy is with legal. If review slips past Friday, launch comms slip too.", kind: "risk", confidence: 0.89, risk: "Legal review of pricing copy may slip launch comms" },
      { from: "Tom", role: "Sales", text: "Anyone up for lunch later?", kind: "chatter", confidence: 0.97 },
      { from: "Ana", role: "Design", text: "I can draft the fallback comms version tonight, just in case.", kind: "todo", confidence: 0.74, todo: { title: "Draft fallback comms version", owner: "Ana", due: "Tonight", confirmed: false } },
      { from: "Leo", role: "Eng", text: "Staging deploy passed all checks. Build is release-candidate ready.", kind: "update", confidence: 0.93, stageEvidence: { stage: "Release candidate", score: 0.86, note: "Staging deploy passed all checks" } },
      { from: "Maya", role: "PM", text: "Partner review moved to Monday. Does that block the 28th?", kind: "question", confidence: 0.88 },
      { from: "Tom", role: "Sales", text: "Partner confirmed Monday is fine, no block on the 28th.", kind: "update", confidence: 0.9 },
      { from: "Maya", role: "PM", text: "@TeamBot summary please — where are we?", kind: "question", confidence: 0.99, mention: true },
    ],
  },
  {
    id: "delivery",
    name: "Client Delivery — Sample Group",
    nameZh: "客户交付 — 示例群",
    stage: "Discovery",
    summary: "Discovery is closing; data access approval is the critical path.",
    summaryZh: "需求调研即将收尾；数据访问审批是关键路径。",
    messages: [
      { from: "Ruth", role: "Lead", text: "Client signed the statement of work this morning.", kind: "decision", confidence: 0.97, stageEvidence: { stage: "Contracted", score: 0.95, note: "SOW signed" } },
      { from: "Ken", role: "Data", text: "We still need data access approval before any migration work.", kind: "risk", confidence: 0.92, risk: "Data access approval blocks migration" },
      { from: "Ruth", role: "Lead", text: "@TeamBot todo: Ken to chase data access approval, due Wednesday.", kind: "todo", confidence: 0.98, mention: true, todo: { title: "Chase data access approval", owner: "Ken", due: "Wed", confirmed: true } },
      { from: "Ivy", role: "PM", text: "Workshop notes are in the shared doc, decisions highlighted.", kind: "update", confidence: 0.87 },
      { from: "Ken", role: "Data", text: "Maybe I should also prototype the import script this week.", kind: "todo", confidence: 0.68, todo: { title: "Prototype import script", owner: "Ken", due: "This week", confirmed: false } },
      { from: "Ivy", role: "PM", text: "Client asked for a demo next Tuesday — can we show the prototype?", kind: "question", confidence: 0.9 },
      { from: "Ruth", role: "Lead", text: "Yes, demo Tuesday with sample data only. No client data until approval lands.", kind: "decision", confidence: 0.94 },
    ],
  },
  {
    id: "rnd",
    name: "R&D Sprint — Sample Group",
    nameZh: "研发冲刺 — 示例群",
    stage: "Experiment",
    summary: "Retrieval experiment shows chunking is the lever; latency budget is tight.",
    summaryZh: "检索实验表明分块是关键杠杆；延迟预算紧张。",
    messages: [
      { from: "Sam", role: "ML", text: "Chunk size 512 beat 1024 on recall, same corpus.", kind: "update", confidence: 0.9 },
      { from: "Jo", role: "Eng", text: "p95 latency is 1.9s. Budget is 1.5s — we have a problem.", kind: "risk", confidence: 0.93, risk: "p95 latency 1.9s over 1.5s budget" },
      { from: "Sam", role: "ML", text: "@TeamBot todo: Jo to profile the reranker by Friday.", kind: "todo", confidence: 0.98, mention: true, todo: { title: "Profile the reranker", owner: "Jo", due: "Fri", confirmed: true } },
      { from: "Jo", role: "Eng", text: "Coffee machine is fixed, finally.", kind: "chatter", confidence: 0.96 },
      { from: "Sam", role: "ML", text: "Decision: ship BM25 hybrid first, embeddings in phase two.", kind: "decision", confidence: 0.95 },
      { from: "Jo", role: "Eng", text: "Hybrid prototype is up in staging for the team to try.", kind: "update", confidence: 0.88, stageEvidence: { stage: "Prototype", score: 0.72, note: "Hybrid prototype in staging — below 0.80 advance threshold" } },
    ],
  },
];

const KIND_LABEL: Record<Kind, { en: string; zh: string; cls: string }> = {
  decision: { en: "Decision", zh: "决策", cls: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" },
  todo: { en: "To-do", zh: "待办", cls: "bg-sky-500/15 text-sky-700 dark:text-sky-300" },
  risk: { en: "Risk", zh: "风险", cls: "bg-rose-500/15 text-rose-700 dark:text-rose-300" },
  update: { en: "Update", zh: "进展", cls: "bg-violet-500/15 text-violet-700 dark:text-violet-300" },
  question: { en: "Question", zh: "问题", cls: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  chatter: { en: "Chatter · ignored", zh: "闲聊 · 已忽略", cls: "bg-zinc-500/15 text-zinc-600 dark:text-zinc-300" },
};

export default function TeamBotSimulator({ lang }: { lang: Lang }) {
  const zh = lang === "zh";
  const [scenarioId, setScenarioId] = useState("launch");
  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [mentionOnly, setMentionOnly] = useState(true);
  const [draftApproval, setDraftApproval] = useState(true);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const visible = scenario.messages.slice(0, shown);
  const todos = visible.flatMap((m) => (m.todo ? [m.todo] : []));
  const risks = visible.flatMap((m) => (m.risk ? [m.risk] : []));
  const decisions = visible.filter((m) => m.kind === "decision");
  const evidence = visible.flatMap((m) => (m.stageEvidence ? [m.stageEvidence] : []));
  const lastEvidence = evidence[evidence.length - 1];
  const stage = lastEvidence && lastEvidence.score >= 0.8 ? lastEvidence.stage : scenario.stage;
  const botReplies = visible.filter((m) => m.mention).length;

  const stats = useMemo(() => ({
    processed: visible.length,
    classified: visible.filter((m) => m.kind !== "chatter").length,
    ignored: visible.filter((m) => m.kind === "chatter").length,
    avgConf: visible.length ? visible.reduce((a, m) => a + m.confidence, 0) / visible.length : 0,
  }), [visible]);

  useEffect(() => {
    if (!playing) return;
    timer.current = setInterval(() => {
      setShown((n) => {
        if (n >= scenario.messages.length) {
          setPlaying(false);
          return n;
        }
        return n + 1;
      });
    }, 1100);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [playing, scenario]);

  function reset(id?: string) {
    if (id) setScenarioId(id);
    setShown(0);
    setPlaying(false);
    setAnswer(null);
  }

  function ask() {
    const q = question.toLowerCase();
    if (!q.trim()) return;
    if (q.includes("salary") || q.includes("工资") || q.includes("other group") || q.includes("别的群")) {
      setAnswer(zh
        ? "拒绝：该问题超出本群记录范围。机器人只依据本群数据作答，不跨群、不猜测。"
        : "Refused: outside this group's records. The bot answers only from this group's own data — no cross-group access, no guessing.");
      return;
    }
    if (q.includes("todo") || q.includes("待办") || q.includes("task")) {
      setAnswer(todos.length
        ? (zh ? `本群当前待办 ${todos.length} 项：` : `${todos.length} open to-do(s) in this group: `) +
          todos.map((t) => `${t.title} (${t.owner}, ${t.due}${t.confirmed ? "" : zh ? "，未确认" : ", unconfirmed"})`).join("; ")
        : zh ? "本群暂无待办记录。先播放对话，机器人会从消息中提取。" : "No to-dos recorded yet. Play the conversation and the bot extracts them from messages.");
      return;
    }
    if (q.includes("risk") || q.includes("风险") || q.includes("block")) {
      setAnswer(risks.length ? risks.join("; ") : zh ? "本群暂无已记录风险。" : "No risks recorded in this group yet.");
      return;
    }
    setAnswer(zh ? scenario.summaryZh : scenario.summary);
  }

  const btn = "rounded-md bg-accent px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-opacity hover:opacity-90 disabled:opacity-40";
  const ghost = "rounded-md border border-line bg-surface px-4 py-2 text-xs font-semibold uppercase tracking-wider text-ink transition-opacity hover:opacity-80 disabled:opacity-40";
  const panel = "rounded-xl border border-line bg-surface p-4";
  const panelTitle = "text-xs font-semibold uppercase tracking-wider text-accent";

  return (
    <div className="mx-auto max-w-6xl px-5 pb-20">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">
          {zh ? "模拟数据 · 虚构群组与人物 · 无真实对话" : "Simulated data · fictional groups and people · no real conversations"}
        </span>
        <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">
          {zh ? "生产系统的安全演示版" : "Safe demo of a production system"}
        </span>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {SCENARIOS.map((s) => (
          <button key={s.id} onClick={() => reset(s.id)} className={s.id === scenarioId ? btn : ghost}>
            {zh ? s.nameZh : s.name}
          </button>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <button className={btn} onClick={() => { if (shown >= scenario.messages.length) setShown(0); setPlaying((p) => !p); }}>
          {playing ? (zh ? "暂停" : "Pause") : shown >= scenario.messages.length ? (zh ? "重播" : "Replay") : (zh ? "播放对话" : "Play conversation")}
        </button>
        <button className={ghost} disabled={shown >= scenario.messages.length} onClick={() => setShown((n) => Math.min(n + 1, scenario.messages.length))}>
          {zh ? "单步" : "Step"}
        </button>
        <button className={ghost} onClick={() => reset()}>{zh ? "重置" : "Reset"}</button>
        <span className="ml-2 text-sm text-muted">
          {shown}/{scenario.messages.length} {zh ? "条消息" : "messages"} · {stats.classified} {zh ? "已分类" : "classified"} · {stats.ignored} {zh ? "已忽略" : "ignored"} · {zh ? "平均置信度" : "avg confidence"} {(stats.avgConf * 100).toFixed(0)}%
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className={`${panel} lg:col-span-3`} aria-label={zh ? "群对话" : "Group conversation"}>
          <h2 className={panelTitle}>{zh ? "群对话 — 机器人实时分类" : "Group conversation — classified live"}</h2>
          <div className="mt-4 space-y-3">
            {visible.length === 0 && (
              <p className="text-sm text-muted">{zh ? "点击「播放对话」，看机器人如何把聊天变成结构化记录。" : "Press Play and watch chat become structured records."}</p>
            )}
            {visible.map((m, i) => (
              <div key={i} className="rounded-lg border border-line bg-paper p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-ink">{m.from}</span>
                  <span className="text-xs text-muted">{m.role}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${KIND_LABEL[m.kind].cls}`}>
                    {zh ? KIND_LABEL[m.kind].zh : KIND_LABEL[m.kind].en}
                  </span>
                  <span className="text-[11px] text-muted">{(m.confidence * 100).toFixed(0)}%</span>
                  {m.mention && <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">@bot</span>}
                </div>
                <p className="mt-1 text-sm text-ink">{m.text}</p>
                {m.mention && (
                  <p className="mt-2 border-l-2 border-accent pl-3 text-sm text-muted">
                    <span className="font-semibold text-accent">TeamBot: </span>
                    {mentionOnly
                      ? (zh ? "已记录并更新结构化表格。未被 @ 的消息只分类、不回复。" : "Recorded and updated the structured base. Unmentioned messages are classified silently, never answered.")
                      : (zh ? "已记录。（当前设置：机器人会主动回复——生产环境默认关闭此行为。）" : "Recorded. (Mention-only is off — production default keeps the bot silent unless mentioned.)")}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="mt-5 border-t border-line pt-4">
            <h3 className={panelTitle}>{zh ? "向机器人提问（仅限本群）" : "Ask the bot (this group only)"}</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") ask(); }}
                placeholder={zh ? "例如：有哪些待办？/ 有什么风险？/ 别的群的工资是多少？" : "Try: what are the to-dos? / any risks? / what is the salary in the other group?"}
                className="min-w-64 flex-1 rounded-md border border-line bg-paper px-3 py-2 text-sm text-ink"
              />
              <button className={btn} onClick={ask}>{zh ? "提问" : "Ask"}</button>
            </div>
            {answer && <p className="mt-3 rounded-lg border border-line bg-paper p-3 text-sm text-ink">{answer}</p>}
          </div>
        </section>

        <div className="space-y-6 lg:col-span-2">
          <section className={panel}>
            <h2 className={panelTitle}>{zh ? "摘要" : "Summary"}</h2>
            <p className="mt-2 text-sm text-ink">{shown ? (zh ? scenario.summaryZh : scenario.summary) : zh ? "尚无消息，摘要为空。" : "No messages yet — summary is empty."}</p>
            <div className="mt-3 flex items-center gap-2 text-sm">
              <span className="text-muted">{zh ? "阶段" : "Stage"}:</span>
              <span className="font-semibold text-ink">{stage}</span>
            </div>
            {lastEvidence && (
              <div className="mt-2">
                <div className="flex justify-between text-xs text-muted">
                  <span>{lastEvidence.note}</span><span>{lastEvidence.score.toFixed(2)}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-paper">
                  <div className={`h-full ${lastEvidence.score >= 0.8 ? "bg-emerald-500" : "bg-amber-500"}`} style={{ width: `${lastEvidence.score * 100}%` }} />
                </div>
                <p className="mt-1 text-xs text-muted">
                  {lastEvidence.score >= 0.8
                    ? zh ? "证据 ≥0.80，阶段自动推进并引用证据。" : "Evidence ≥0.80 — stage advances automatically, with the evidence cited."
                    : zh ? "证据 <0.80，阶段不推进。宁可慢，不可假。" : "Evidence <0.80 — stage does not advance. Slow beats false."}
                </p>
              </div>
            )}
          </section>

          <section className={panel}>
            <h2 className={panelTitle}>{zh ? "待办" : "To-dos"} ({todos.length})</h2>
            {todos.length === 0 ? <p className="mt-2 text-sm text-muted">{zh ? "暂无。" : "None yet."}</p> : (
              <ul className="mt-2 space-y-2">
                {todos.map((t, i) => (
                  <li key={i} className="flex flex-wrap items-center gap-2 text-sm text-ink">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${t.confirmed ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/15 text-amber-700 dark:text-amber-300"}`}>
                      {t.confirmed ? (zh ? "已确认" : "Confirmed") : (zh ? "未确认" : "Unconfirmed")}
                    </span>
                    <span>{t.title} — {t.owner} · {t.due}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-2 text-xs text-muted">{zh ? "模型永不把待办标为已确认；确认只能来自人。" : "The model never marks a to-do confirmed. Confirmation comes only from a human."}</p>
          </section>

          <section className={panel}>
            <h2 className={panelTitle}>{zh ? "风险与决策" : "Risks & decisions"}</h2>
            {risks.length === 0 && decisions.length === 0 && <p className="mt-2 text-sm text-muted">{zh ? "暂无。" : "None yet."}</p>}
            {risks.map((r, i) => <p key={`r${i}`} className="mt-2 text-sm text-rose-700 dark:text-rose-300">⚠ {r}</p>)}
            {decisions.map((d, i) => <p key={`d${i}`} className="mt-2 text-sm text-ink">✓ {d.text}</p>)}
          </section>

          <section className={panel}>
            <h2 className={panelTitle}>{zh ? "护栏（生产规则）" : "Guardrails (production rules)"}</h2>
            <label className="mt-3 flex items-start gap-2 text-sm text-ink">
              <input type="checkbox" checked={mentionOnly} onChange={(e) => setMentionOnly(e.target.checked)} className="mt-1" />
              <span>{zh ? "仅在被 @ 时回复（裸 @ 保持安静）" : "Reply only when @mentioned (bare mention stays silent)"}</span>
            </label>
            <label className="mt-2 flex items-start gap-2 text-sm text-ink">
              <input type="checkbox" checked={draftApproval} onChange={(e) => setDraftApproval(e.target.checked)} className="mt-1" />
              <span>{zh ? "对外动作先生成草稿，人工批准后发送" : "Outbound actions draft first, send only after human approval"}</span>
            </label>
            <p className="mt-3 text-xs text-muted">
              {zh
                ? `本群回复 ${botReplies} 次。回答只来自本群记录；删除、确认、部署与密钥永不无人值守。`
                : `${botReplies} bot repl${botReplies === 1 ? "y" : "ies"} in this group. Answers come only from this group's records; deletes, confirmations, deploys and secrets are never unsupervised.`}
              {draftApproval ? (zh ? " 草稿审批：开。" : " Draft approval: on.") : (zh ? " 草稿审批：关（生产环境不允许）。" : " Draft approval: off (not allowed in production).")}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
