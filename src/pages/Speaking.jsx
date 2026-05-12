import {
  AlertCircle,
  Bot,
  Loader2,
  Mic,
  MicOff,
  MessageCircle,
  RefreshCw,
  Send,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { speakingScenarios } from "../data/words.js";
import { hasOpenAIKey, requestAiFeedback } from "../services/aiService.js";
import {
  createPronunciationReport,
  isSpeechRecognitionSupported,
  startEnglishRecognition,
} from "../services/speechService.js";
import { addXp, updateDailyProgress } from "../utils/storage.js";

export default function Speaking({ data, setData }) {
  const [scenarioId, setScenarioId] = useState(speakingScenarios[0].id);
  const [answer, setAnswer] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState("");
  const [speechNotice, setSpeechNotice] = useState("");
  const [pronunciationReport, setPronunciationReport] = useState(null);
  const [retryPayload, setRetryPayload] = useState(null);
  const recognitionRef = useRef(null);
  const scenario = speakingScenarios.find((item) => item.id === scenarioId);
  const logs = useMemo(() => {
    return data.speakingLogs
      .filter((item) => item.scenarioId === scenarioId)
      .slice()
      .reverse();
  }, [data.speakingLogs, scenarioId]);

  const submitAnswer = async (answerOverride = answer, scenarioOverride = scenario) => {
    const originalAnswer = answerOverride.trim();
    if (!originalAnswer || isLoading) return;

    setIsLoading(true);
    setError("");
    setRetryPayload(null);

    try {
      const result = await requestAiFeedback({
        answer: originalAnswer,
        scenario: scenarioOverride,
      });
      const log = {
        id: `${Date.now()}`,
        scenarioId: scenarioOverride.id,
        scenarioName: scenarioOverride.name,
        question: scenarioOverride.question,
        answer: originalAnswer,
        originalAnswer,
        correctedSentence: result.feedback.corrected_sentence,
        score: result.feedback.score,
        feedback: result.feedback,
        feedbackSource: result.source,
        model: result.model,
        createdAt: new Date().toISOString(),
      };

      setData((current) => ({
        ...updateDailyProgress(addXp(current, 8), "speaking", 1),
        speakingLogs: [log, ...current.speakingLogs].slice(0, 30),
      }));
      setAnswer("");
    } catch (requestError) {
      setError(requestError.message || "AI 反馈请求失败，请稍后重试。");
      setRetryPayload({
        answer: originalAnswer,
        scenario: scenarioOverride,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const retryFeedback = () => {
    if (!retryPayload) return;
    submitAnswer(retryPayload.answer, retryPayload.scenario);
  };

  const startRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const targetSentence = answer.trim() || scenario.question;
    setSpeechNotice("");
    setPronunciationReport(null);

    recognitionRef.current = startEnglishRecognition({
      onStart: () => setIsRecording(true),
      onResult: ({ transcript, isMock }) => {
        if (!transcript) return;
        setAnswer(transcript);
        setPronunciationReport(createPronunciationReport(targetSentence, transcript));
        if (isMock) {
          setSpeechNotice("当前浏览器不支持语音识别，请使用 Chrome。已使用 mock 识别结果。");
        }
      },
      onError: (message) => setSpeechNotice(message),
      onEnd: () => setIsRecording(false),
    });

    if (!isSpeechRecognitionSupported()) {
      setIsRecording(true);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4 pb-8">
      <section className="glass-card">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="muted-label">AI Speaking</p>
            <h2 className="section-title">AI 口语陪练</h2>
            <p className="mt-1 text-sm font-semibold text-slate-500">
              {hasOpenAIKey() ? "真实 AI 反馈已启用" : "未配置 API Key，当前使用 mock 反馈"}
            </p>
          </div>
          <div className="grid h-12 w-12 place-items-center rounded-lg bg-ocean/10 text-ocean">
            <MessageCircle />
          </div>
        </div>

        <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
          {speakingScenarios.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => setScenarioId(item.id)}
              disabled={isLoading}
              className={`chip ${
                scenarioId === item.id
                  ? "border-ink bg-ink text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-ocean"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>
      </section>

      <section className="glass-card min-h-[520px]">
        <div className="space-y-5">
          <AiBubble>
            <p className="text-base font-black leading-7">{scenario.question}</p>
            <p className="mt-2 text-sm font-semibold leading-6 text-slate-500">
              {scenario.tip}
            </p>
          </AiBubble>

          {logs.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 bg-white/70 p-5 text-center">
              <p className="text-sm font-black text-slate-500">
                输入一段英文回答，AI 会给出语法、自然表达和推荐说法。
              </p>
            </div>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="space-y-3">
                <UserBubble text={log.answer} />
                <AiBubble>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-black text-ink">AI 反馈</p>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-500">
                      {log.feedbackSource === "mock" ? "Mock" : log.model || "OpenAI"}
                    </span>
                  </div>
                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    <ScoreCard label="综合评分" value={getFeedbackScore(log)} />
                    <ScoreCard label="语法表现" value={getGrammarScore(log)} />
                    <ScoreCard label="自然度" value={getNaturalScore(log)} />
                  </div>
                  <CorrectedSentence text={getCorrectedSentence(log)} />
                  <div className="mt-3 space-y-2">
                    <Feedback
                      title="语法问题"
                      text={log.feedback.grammar_feedback || log.feedback.grammar}
                    />
                    <Feedback
                      title="更自然的表达"
                      text={log.feedback.natural_expression || log.feedback.natural}
                    />
                    <Feedback
                      title="词汇建议"
                      text={log.feedback.vocabulary_suggestion || log.feedback.recommended}
                    />
                    <Feedback
                      title="中文解释"
                      text={log.feedback.chinese_explanation || "暂无中文解释。"}
                    />
                  </div>
                  <p className="mt-3 text-xs font-semibold text-slate-400">
                    {formatTime(log.createdAt)}
                  </p>
                </AiBubble>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="sticky bottom-24 z-20 rounded-lg border border-slate-200 bg-white p-3 shadow-lift">
        {speechNotice && (
          <div className="mb-3 rounded-lg border border-honey/30 bg-honey/15 p-3 text-sm font-bold text-amber-800">
            {speechNotice}
          </div>
        )}

        {pronunciationReport && (
          <PronunciationReport report={pronunciationReport} />
        )}

        {error && (
          <div className="mb-3 rounded-lg border border-coral/30 bg-coral/10 p-3">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 shrink-0 text-coral" size={18} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-black text-red-700">AI 请求失败</p>
                <p className="mt-1 break-words text-sm font-semibold text-red-700">
                  {error}
                </p>
              </div>
            </div>
            {retryPayload && (
              <button type="button" onClick={retryFeedback} className="danger-button mt-3 h-10">
                <RefreshCw size={16} />
                重试
              </button>
            )}
          </div>
        )}

        <textarea
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          disabled={isLoading}
          className="min-h-24 w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-4 text-base font-semibold text-ink outline-none transition placeholder:text-slate-400 focus:border-ocean focus:bg-white focus:ring-4 focus:ring-ocean/10"
          placeholder="Type your English answer here..."
        />

        <button
          type="button"
          onClick={startRecording}
          disabled={isLoading}
          className={`mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg text-sm font-black shadow-soft transition active:scale-[0.98] ${
            isRecording
              ? "bg-coral text-white"
              : "border border-ocean/20 bg-ocean/10 text-ocean hover:border-ocean"
          } disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400`}
        >
          {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
          {isRecording ? "停止录音" : "开始录音"}
        </button>

        <button
          type="button"
          onClick={() => submitAnswer()}
          disabled={isLoading || !answer.trim()}
          className="primary-button mt-3 w-full disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
        >
          {isLoading ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
          {isLoading ? "AI 正在分析..." : "发送回答"}
        </button>
      </section>
    </div>
  );
}

function PronunciationReport({ report }) {
  return (
    <div className="mb-3 rounded-lg border border-ocean/20 bg-ocean/10 p-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-black text-ink">发音练习</p>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-ocean">
          {report.score}/100
        </span>
      </div>
      <div className="mt-3 grid gap-2">
        <SpeechLine label="原句" text={report.original} />
        <SpeechLine label="识别结果" text={report.transcript} />
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
        <div className="h-full rounded-full bg-ocean" style={{ width: `${report.score}%` }} />
      </div>
      <div className="mt-3">
        <p className="text-xs font-black text-slate-500">建议重新练习的单词</p>
        {report.weakWords.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {report.weakWords.map((word) => (
              <span
                key={word}
                className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-600"
              >
                {word}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-1 text-sm font-semibold text-slate-600">
            暂无明显薄弱词，可以继续挑战更长表达。
          </p>
        )}
      </div>
    </div>
  );
}

function SpeechLine({ label, text }) {
  return (
    <div className="rounded-lg bg-white p-3">
      <p className="text-xs font-black text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-bold leading-6 text-ink">{text}</p>
    </div>
  );
}

function AiBubble({ children }) {
  return (
    <div className="flex items-start gap-3">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-ocean/10 text-ocean">
        <Bot size={20} />
      </div>
      <div className="max-w-[88%] rounded-lg rounded-tl-sm border border-slate-100 bg-white p-4 shadow-soft">
        {children}
      </div>
    </div>
  );
}

function UserBubble({ text }) {
  return (
    <div className="flex items-start justify-end gap-3">
      <div className="max-w-[88%] rounded-lg rounded-tr-sm bg-ink p-4 text-white shadow-lift">
        <p className="text-sm font-semibold leading-6">{text}</p>
      </div>
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-mint/10 text-mint">
        <UserRound size={20} />
      </div>
    </div>
  );
}

function ScoreCard({ label, value }) {
  const safeValue = Math.min(100, Math.max(0, Math.round(Number(value) || 0)));

  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <div className="flex items-center justify-between text-xs font-black text-slate-400">
        <span>{label}</span>
        <span>{safeValue}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full rounded-full bg-mint" style={{ width: `${safeValue}%` }} />
      </div>
    </div>
  );
}

function CorrectedSentence({ text }) {
  return (
    <div className="mt-3 rounded-lg border border-mint/20 bg-mint/10 p-3">
      <p className="text-xs font-black uppercase tracking-[0.14em] text-mint">
        Corrected
      </p>
      <p className="mt-2 text-sm font-black leading-6 text-ink">{text}</p>
    </div>
  );
}

function Feedback({ title, text }) {
  return (
    <div className="flex gap-3 rounded-lg border border-slate-100 bg-white p-3">
      <Sparkles className="mt-0.5 shrink-0 text-honey" size={18} />
      <div>
        <p className="text-sm font-black text-ink">{title}</p>
        <p className="mt-1 text-sm leading-6 text-slate-600">{text}</p>
      </div>
    </div>
  );
}

function getFeedbackScore(log) {
  return log.score || log.feedback.score || log.feedback.scores?.fluency || 78;
}

function getGrammarScore(log) {
  return log.feedback.scores?.grammar || Math.max(0, getFeedbackScore(log) - 4);
}

function getNaturalScore(log) {
  return log.feedback.scores?.naturalness || Math.max(0, getFeedbackScore(log) - 2);
}

function getCorrectedSentence(log) {
  return log.correctedSentence || log.feedback.corrected_sentence || log.answer;
}

function formatTime(value) {
  if (!value) return "";

  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}
