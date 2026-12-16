"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Lang = "en" | "zh";

interface Drill {
  hanzi: string;
  pinyin: string;
  meaning: string;
  meaningZh: string;
  tones: number[]; // 1-4, 0 neutral
}

const DRILLS: Drill[] = [
  { hanzi: "妈", pinyin: "mā", meaning: "mother", meaningZh: "妈妈", tones: [1] },
  { hanzi: "麻", pinyin: "má", meaning: "hemp / numb", meaningZh: "麻木", tones: [2] },
  { hanzi: "马", pinyin: "mǎ", meaning: "horse", meaningZh: "马", tones: [3] },
  { hanzi: "骂", pinyin: "mà", meaning: "to scold", meaningZh: "责骂", tones: [4] },
  { hanzi: "你好", pinyin: "nǐ hǎo", meaning: "hello", meaningZh: "你好", tones: [3, 3] },
  { hanzi: "中国", pinyin: "Zhōngguó", meaning: "China", meaningZh: "中国", tones: [1, 2] },
  { hanzi: "北京", pinyin: "Běijīng", meaning: "Beijing", meaningZh: "北京", tones: [3, 1] },
  { hanzi: "谢谢", pinyin: "xièxie", meaning: "thank you", meaningZh: "谢谢", tones: [4, 0] },
  { hanzi: "学习", pinyin: "xuéxí", meaning: "to study", meaningZh: "学习", tones: [2, 2] },
  { hanzi: "朋友", pinyin: "péngyou", meaning: "friend", meaningZh: "朋友", tones: [2, 0] },
  { hanzi: "老师", pinyin: "lǎoshī", meaning: "teacher", meaningZh: "老师", tones: [3, 1] },
  { hanzi: "咖啡", pinyin: "kāfēi", meaning: "coffee", meaningZh: "咖啡", tones: [1, 1] },
];

const TONE_CONTOUR: Record<number, number[]> = {
  1: [4.8, 4.9, 5.0, 5.0, 5.0, 5.0, 5.0, 5.0, 4.9, 4.9],
  2: [2.6, 2.8, 3.1, 3.4, 3.7, 4.0, 4.3, 4.6, 4.8, 5.0],
  3: [3.4, 3.0, 2.6, 2.2, 1.9, 1.8, 2.0, 2.4, 3.0, 3.6],
  4: [5.0, 4.8, 4.5, 4.1, 3.6, 3.1, 2.6, 2.1, 1.7, 1.4],
  0: [2.6, 2.6, 2.5, 2.5, 2.4, 2.4, 2.4, 2.3, 2.3, 2.3],
};

const TONE_INFO = [
  { tone: 1, name: "High level", nameZh: "阴平 · 高平", example: "妈 mā", desc: "High and flat, like holding a note.", descZh: "高而平，像持续一个音。" },
  { tone: 2, name: "Rising", nameZh: "阳平 · 上升", example: "麻 má", desc: "Rises like a question in English.", descZh: "向上升，像英语疑问句的尾音。" },
  { tone: 3, name: "Dipping", nameZh: "上声 · 曲折", example: "马 mǎ", desc: "Dips low, then rises. Often just low in speech.", descZh: "先降后升；口语中常只读低平。" },
  { tone: 4, name: "Falling", nameZh: "去声 · 下降", example: "骂 mà", desc: "Sharp fall, like a command.", descZh: "快速下降，像下命令。" },
  { tone: 0, name: "Neutral", nameZh: "轻声", example: "吗 ma", desc: "Short and light, no full contour.", descZh: "短而轻，没有完整曲线。" },
];

const QUIZ = [
  { prompt: "买 mǎi vs 卖 mài — which means “to sell”?", promptZh: "买 mǎi 与 卖 mài——哪个是“卖”？", options: ["买 mǎi (3rd)", "卖 mài (4th)"], answer: 1 },
  { prompt: "问 wèn vs 吻 wěn — which means “to ask”?", promptZh: "问 wèn 与 吻 wěn——哪个是“问”？", options: ["问 wèn (4th)", "吻 wěn (3rd)"], answer: 0 },
  { prompt: "汤 tāng vs 糖 táng — which means “sugar”?", promptZh: "汤 tāng 与 糖 táng——哪个是“糖”？", options: ["汤 tāng (1st)", "糖 táng (2nd)"], answer: 1 },
  { prompt: "睡觉 shuìjiào — what are the tones?", promptZh: "睡觉 shuìjiào——声调是？", options: ["4th + 4th", "3rd + 1st", "2nd + 4th"], answer: 0 },
];

function targetContour(tones: number[]): number[] {
  return tones.flatMap((t) => TONE_CONTOUR[t]);
}

function scoreContour(user: number[], target: number[]): number {
  if (user.length < 8) return 0;
  const resample = (arr: number[], n: number) =>
    Array.from({ length: n }, (_, i) => arr[Math.min(arr.length - 1, Math.floor((i / n) * arr.length))]);
  const u = resample(user, 40);
  const t = resample(target, 40);
  const norm = (arr: number[]) => {
    const min = Math.min(...arr), max = Math.max(...arr), range = max - min || 1;
    return arr.map((v) => (v - min) / range);
  };
  const un = norm(u), tn = norm(t);
  const err = un.reduce((a, v, i) => a + Math.abs(v - tn[i]), 0) / 40;
  return Math.max(0, Math.min(100, Math.round((1 - err * 1.6) * 100)));
}

function autocorrelate(buf: Float32Array, sampleRate: number): number {
  let rms = 0;
  for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / buf.length);
  if (rms < 0.01) return -1;
  let r1 = 0, r2 = buf.length - 1;
  const threshold = 0.2;
  for (let i = 0; i < buf.length / 2; i++) if (Math.abs(buf[i]) < threshold) { r1 = i; break; }
  for (let i = 1; i < buf.length / 2; i++) if (Math.abs(buf[buf.length - i]) < threshold) { r2 = buf.length - i; break; }
  const b = buf.slice(r1, r2);
  const c = new Array(b.length).fill(0);
  for (let i = 0; i < b.length; i++) for (let j = 0; j < b.length - i; j++) c[i] += b[j] * b[j + i];
  let d = 0;
  while (d < c.length - 1 && c[d] > c[d + 1]) d++;
  let maxVal = -1, maxPos = -1;
  for (let i = d; i < c.length; i++) if (c[i] > maxVal) { maxVal = c[i]; maxPos = i; }
  if (maxPos <= 0) return -1;
  const freq = sampleRate / maxPos;
  return freq >= 60 && freq <= 500 ? freq : -1;
}

export default function ToneCompanion({ lang }: { lang: Lang }) {
  const zh = lang === "zh";
  const [drillIdx, setDrillIdx] = useState(4);
  const drill = DRILLS[drillIdx];
  const target = useMemo(() => targetContour(drill.tones), [drill]);
  const [userTrace, setUserTrace] = useState<number[]>([]);
  const [score, setScore] = useState<number | null>(null);
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState<number[]>([]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizPicked, setQuizPicked] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const audioRef = useRef<{ ctx: AudioContext; stream: MediaStream; raf: number } | null>(null);

  const W = 640, H = 220, PAD = 24;
  const toPoints = (arr: number[], min: number, max: number) =>
    arr.map((v, i) => `${PAD + (i / Math.max(1, arr.length - 1)) * (W - PAD * 2)},${H - PAD - ((v - min) / (max - min || 1)) * (H - PAD * 2)}`).join(" ");

  const userNorm = useMemo(() => {
    if (userTrace.length < 2) return [];
    const semis = userTrace.map((f) => 12 * Math.log2(f / 100));
    const min = Math.min(...semis), max = Math.max(...semis);
    return semis.map((v) => 1.4 + ((v - min) / (max - min || 1)) * 3.6);
  }, [userTrace]);

  async function startMic() {
    setMicError(null);
    setUserTrace([]);
    setScore(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new AudioContext();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      const buf = new Float32Array(analyser.fftSize);
      const trace: number[] = [];
      const started = performance.now();
      setListening(true);
      const tick = () => {
        analyser.getFloatTimeDomainData(buf);
        const f = autocorrelate(buf, ctx.sampleRate);
        if (f > 0) {
          trace.push(f);
          setUserTrace([...trace]);
        }
        if (performance.now() - started < 4000) {
          audioRef.current = { ctx, stream, raf: requestAnimationFrame(tick) };
        } else {
          stopMic(trace);
        }
      };
      tick();
    } catch {
      setMicError(zh ? "无法使用麦克风。请允许浏览器麦克风权限，或使用「模拟发声」体验评分。" : "Microphone unavailable. Allow mic access, or use Simulate voice to try the scoring.");
      setListening(false);
    }
  }

  function stopMic(trace?: number[]) {
    const a = audioRef.current;
    if (a) {
      cancelAnimationFrame(a.raf);
      a.stream.getTracks().forEach((t) => t.stop());
      a.ctx.close().catch(() => undefined);
      audioRef.current = null;
    }
    setListening(false);
    const t = trace ?? userTrace;
    if (t.length >= 8) {
      const semis = t.map((f) => 12 * Math.log2(f / 100));
      const s = scoreContour(semis, target);
      setScore(s);
      setAttempts((prev) => [...prev, s]);
    }
  }

  function simulate() {
    const base = 130 + Math.random() * 60;
    const trace = target.map((v, i) => base * Math.pow(2, ((v - 3.2) * 2.2 + Math.sin(i * 1.7) * 0.35) / 12));
    setUserTrace(trace);
    const semis = trace.map((f) => 12 * Math.log2(f / 100));
    const s = scoreContour(semis, target);
    setScore(s);
    setAttempts((prev) => [...prev, s]);
  }

  useEffect(() => () => { if (audioRef.current) stopMic(); }, []);

  const btn = "rounded-md bg-accent px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-opacity hover:opacity-90 disabled:opacity-40";
  const ghost = "rounded-md border border-line bg-surface px-4 py-2 text-xs font-semibold uppercase tracking-wider text-ink transition-opacity hover:opacity-80";
  const panel = "rounded-xl border border-line bg-surface p-4";
  const panelTitle = "text-xs font-semibold uppercase tracking-wider text-accent";
  const avg = attempts.length ? Math.round(attempts.reduce((a, b) => a + b, 0) / attempts.length) : null;

  return (
    <div className="mx-auto max-w-6xl px-5 pb-20">
      <div className="mb-4 flex flex-wrap gap-2">
        <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">
          {zh ? "数据集：474 音节 · 500 声调搭配 · 53 最小对立对 · 12.5 万拼音词库" : "Dataset: 474 syllables · 500 tone-pair drills · 53 minimal pairs · 125k pinyin lexicon"}
        </span>
        <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">
          {zh ? "音频只在本机处理，不上传" : "Audio processed on-device only, never uploaded"}
        </span>
        <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">
          {zh ? "不用合成语音做目标音——它会读错声调" : "No synthesized target audio — it gets tones wrong"}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className={`${panel} lg:col-span-3`}>
          <h2 className={panelTitle}>{zh ? "音高轨迹跟读" : "Pitch-trace shadowing"}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {DRILLS.map((d, i) => (
              <button key={d.hanzi} onClick={() => { setDrillIdx(i); setUserTrace([]); setScore(null); }}
                className={i === drillIdx ? btn : ghost}>
                {d.hanzi} {d.pinyin}
              </button>
            ))}
          </div>

          <div className="mt-5 text-center">
            <div className="text-6xl font-semibold text-ink">{drill.hanzi}</div>
            <div className="mt-1 text-lg text-muted">{drill.pinyin} · {zh ? drill.meaningZh : drill.meaning} · {zh ? "声调" : "tone"} {drill.tones.map((t) => t === 0 ? "·" : t).join("-")}</div>
          </div>

          <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full rounded-lg border border-line bg-paper" role="img" aria-label={zh ? "目标音高曲线与你的曲线" : "Target pitch contour and your trace"}>
            {[1, 2, 3, 4, 5].map((v) => (
              <g key={v}>
                <line x1={PAD} x2={W - PAD} y1={H - PAD - ((v - 1) / 4) * (H - PAD * 2)} y2={H - PAD - ((v - 1) / 4) * (H - PAD * 2)} stroke="currentColor" opacity="0.12" />
                <text x={6} y={H - PAD - ((v - 1) / 4) * (H - PAD * 2) + 4} fontSize="11" fill="currentColor" opacity="0.55">{v}</text>
              </g>
            ))}
            <polyline points={toPoints(target, 1, 5)} fill="none" stroke="#7c3aed" strokeWidth="3" strokeLinecap="round" />
            {userNorm.length > 1 && <polyline points={toPoints(userNorm, 1, 5)} fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round" />}
          </svg>
          <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted">
            <span><span className="mr-1 inline-block h-2 w-4 rounded bg-violet-600" />{zh ? "目标曲线（Chao 五度）" : "Target contour (Chao 5-point)"}</span>
            <span><span className="mr-1 inline-block h-2 w-4 rounded bg-emerald-600" />{zh ? "你的音高" : "Your pitch"}</span>
            {score !== null && <span className="font-semibold text-ink">{zh ? "得分" : "Score"}: {score}/100{score >= 80 ? (zh ? " — 很好" : " — strong") : score >= 55 ? (zh ? " — 接近了" : " — close") : (zh ? " — 再试一次，注意方向" : " — retry, watch the direction")}</span>}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {!listening
              ? <button className={btn} onClick={startMic}>{zh ? "🎙 录音 4 秒" : "🎙 Record 4 seconds"}</button>
              : <button className={btn} onClick={() => stopMic()}>{zh ? "停止并评分" : "Stop & score"}</button>}
            <button className={ghost} onClick={simulate}>{zh ? "模拟发声（无麦克风）" : "Simulate voice (no mic)"}</button>
            <button className={ghost} onClick={() => { setDrillIdx((drillIdx + 1) % DRILLS.length); setUserTrace([]); setScore(null); }}>{zh ? "下一个" : "Next drill"}</button>
          </div>
          {micError && <p className="mt-3 text-sm text-rose-700 dark:text-rose-300">{micError}</p>}
          {attempts.length > 0 && (
            <p className="mt-3 text-sm text-muted">
              {zh ? `已尝试 ${attempts.length} 次 · 平均 ${avg}/100 · 最佳 ${Math.max(...attempts)}/100` : `${attempts.length} attempt(s) · average ${avg}/100 · best ${Math.max(...attempts)}/100`}
            </p>
          )}
        </section>

        <div className="space-y-6 lg:col-span-2">
          <section className={panel}>
            <h2 className={panelTitle}>{zh ? "四声图谱" : "Tone atlas"}</h2>
            <div className="mt-3 space-y-3">
              {TONE_INFO.map((t) => (
                <div key={t.tone} className="flex items-center gap-3">
                  <svg viewBox="0 0 100 44" className="h-11 w-24 flex-none rounded border border-line bg-paper">
                    <polyline points={TONE_CONTOUR[t.tone].map((v, i) => `${6 + i * 9.5},${40 - ((v - 1) / 4) * 34}`).join(" ")} fill="none" stroke="#7c3aed" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                  <div>
                    <div className="text-sm font-semibold text-ink">{t.example} · {zh ? t.nameZh : t.name}</div>
                    <div className="text-xs text-muted">{zh ? t.descZh : t.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className={panel}>
            <h2 className={panelTitle}>{zh ? "最小对立对小测" : "Minimal-pair quiz"} · {quizScore}/{QUIZ.length}</h2>
            <p className="mt-3 text-sm font-medium text-ink">{zh ? QUIZ[quizIdx].promptZh : QUIZ[quizIdx].prompt}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {QUIZ[quizIdx].options.map((o, i) => (
                <button key={o} disabled={quizPicked !== null}
                  onClick={() => { setQuizPicked(i); if (i === QUIZ[quizIdx].answer) setQuizScore((s) => s + 1); }}
                  className={quizPicked === null ? ghost : i === QUIZ[quizIdx].answer ? btn : ghost}>
                  {o}
                </button>
              ))}
            </div>
            {quizPicked !== null && (
              <div className="mt-3 flex items-center gap-3">
                <span className="text-sm text-ink">{quizPicked === QUIZ[quizIdx].answer ? (zh ? "✓ 答对了" : "✓ Correct") : (zh ? "✗ 再想想声调方向" : "✗ Not quite — check the tone direction")}</span>
                <button className={ghost} onClick={() => { setQuizIdx((quizIdx + 1) % QUIZ.length); setQuizPicked(null); if (quizIdx === QUIZ.length - 1) setQuizScore(0); }}>
                  {zh ? "下一题" : "Next"}
                </button>
              </div>
            )}
            <p className="mt-3 text-xs text-muted">
              {zh ? "研究依据：先把最小对立对听辨练到约 90% 再练开口；听方向，不听高低。" : "Evidence base: train minimal-pair perception to ~90% before speaking drills; listen for pitch direction, not height."}
            </p>
          </section>

          <section className={panel}>
            <h2 className={panelTitle}>{zh ? "为什么这样设计" : "Why it is built this way"}</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
              <li>{zh ? "按声调搭配成块学习，不孤立背单字。" : "Learn words as tone-pair chunks, never as bare syllables."}</li>
              <li>{zh ? "哼唱曲线 + 手势，比跟读更有效。" : "Hum the contour and trace it by hand — it beats repeat-after-me."}</li>
              <li>{zh ? "目标曲线来自数据集的 Chao 向量，不用会读错调的合成语音。" : "Targets come from dataset Chao vectors, not tone-breaking synthesized speech."}</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
