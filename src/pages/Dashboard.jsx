import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  Layers,
  MessageCircle,
  PenLine,
  Sparkles,
  Zap,
} from "lucide-react";
import ProgressCard from "../components/ProgressCard.jsx";
import { words } from "../data/words.js";
import { getDueReviewCount } from "../utils/srs.js";

const taskTargets = [
  {
    key: "vocabulary",
    label: "学习 5 个新单词",
    target: 5,
    page: "vocabulary",
    icon: BookOpen,
    tone: "text-ocean",
    bg: "bg-ocean/10",
  },
  {
    key: "quiz",
    label: "完成 1 组每日测验",
    target: 1,
    page: "quiz",
    icon: PenLine,
    tone: "text-honey",
    bg: "bg-honey/15",
  },
  {
    key: "speaking",
    label: "完成 1 次口语回答",
    target: 1,
    page: "speaking",
    icon: MessageCircle,
    tone: "text-mint",
    bg: "bg-mint/10",
  },
];

export default function Dashboard({ data, level, onNavigate }) {
  const dueReviewCount = getDueReviewCount(words, data.wordProgress, data.mistakes);
  const dynamicTasks = [
    {
      key: "review",
      label: `复习 ${dueReviewCount} 个到期单词`,
      target: Math.max(1, dueReviewCount),
      page: "vocabulary",
      icon: Layers,
      tone: "text-coral",
      bg: "bg-coral/10",
      valueOverride: dueReviewCount === 0 ? 1 : Math.min(data.daily?.review || 0, dueReviewCount),
    },
    ...taskTargets,
  ];
  const progress =
    (dynamicTasks.reduce((sum, task) => {
      const value = task.valueOverride ?? data.daily?.[task.key] ?? 0;
      return sum + Math.min(value, task.target) / task.target;
    }, 0) /
      dynamicTasks.length) *
    100;

  return (
    <div className="space-y-4">
      <section className="rounded-lg bg-ink p-5 text-white shadow-lift">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold text-white/60">Welcome back</p>
            <h2 className="mt-2 text-3xl font-black">今天练一点，英语稳一点</h2>
            <p className="mt-2 text-sm font-semibold leading-6 text-white/70">
              今日目标：复习 {dueReviewCount} 个到期单词，完成单词、测验和口语练习。
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("vocabulary")}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-black text-ink transition hover:bg-slate-100 active:scale-[0.98]"
          >
            开始今日学习
            <ArrowRight size={18} />
          </button>
        </div>
      </section>

      <div className="page-grid">
        <ProgressCard
          progress={progress}
          streakDays={data.streakDays}
          level={level}
          xp={data.xp}
        />

        <section className="grid gap-3 md:col-span-5">
          <MetricCard
            icon={Flame}
            label="连续打卡"
            value={`${data.streakDays} 天`}
            helper="保持节奏会让复习更轻松"
            tone="text-coral"
          />
          <MetricCard
            icon={Zap}
            label="当前 XP"
            value={data.xp}
            helper={`等级 ${level}`}
            tone="text-ocean"
          />
          <MetricCard
            icon={Sparkles}
            label="掌握单词"
            value={data.masteredWords.length}
            helper={`${data.mistakes.length} 个内容待复习`}
            tone="text-mint"
          />
          <MetricCard
            icon={Layers}
            label="今日待复习"
            value={dueReviewCount}
            helper="错题本单词会排在最前"
            tone="text-coral"
          />
        </section>
      </div>

      <section>
        <div className="mb-3 flex items-end justify-between">
          <div>
            <p className="muted-label">Daily Plan</p>
            <h2 className="section-title">每日任务卡片</h2>
          </div>
          <p className="text-sm font-black text-ocean">{Math.round(progress)}%</p>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {dynamicTasks.map((task) => {
            const value = task.valueOverride ?? data.daily?.[task.key] ?? 0;
            const done = value >= task.target;
            const Icon = task.icon;

            return (
              <button
                key={task.key}
                type="button"
                onClick={() => onNavigate(task.page)}
                className="glass-card text-left transition hover:-translate-y-0.5 hover:shadow-lift active:scale-[0.99]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className={`grid h-12 w-12 place-items-center rounded-lg ${task.bg}`}>
                    <Icon className={task.tone} strokeWidth={2.5} />
                  </div>
                  {done && <CheckCircle2 className="text-leaf" />}
                </div>
                <h3 className="mt-5 text-lg font-black text-ink">{task.label}</h3>
                <p className="mt-1 text-sm font-semibold text-slate-500">
                  已完成 {Math.min(value, task.target)}/{task.target}
                </p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${done ? "bg-leaf" : "bg-ocean"}`}
                    style={{ width: `${Math.min(100, (value / task.target) * 100)}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, helper, tone }) {
  return (
    <article className="glass-card flex items-center gap-4">
      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-slate-50">
        <Icon className={tone} strokeWidth={2.5} />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-bold text-slate-400">{label}</p>
        <p className="truncate text-2xl font-black text-ink">{value}</p>
        <p className="truncate text-xs font-semibold text-slate-500">{helper}</p>
      </div>
    </article>
  );
}
