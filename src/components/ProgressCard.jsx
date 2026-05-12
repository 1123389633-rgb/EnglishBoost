import { Flame, Sparkles, Trophy } from "lucide-react";

export default function ProgressCard({ progress, streakDays, level, xp }) {
  const safeProgress = Math.min(100, Math.max(0, Math.round(progress)));
  const nextLevelXp = xp < 80 ? 80 : xp < 180 ? 180 : xp < 360 ? 360 : 600;
  const xpProgress = Math.min(100, Math.round((xp / nextLevelXp) * 100));

  return (
    <section className="glass-card overflow-hidden md:col-span-7">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex justify-center sm:w-44">
          <div
            className="grid h-40 w-40 place-items-center rounded-full shadow-[inset_0_0_0_10px_rgba(255,255,255,0.75)]"
            style={{
              background: `conic-gradient(#20c997 ${safeProgress * 3.6}deg, #e5edf3 0deg)`,
            }}
          >
            <div className="grid h-[7.5rem] w-[7.5rem] place-items-center rounded-full bg-white shadow-soft">
              <div className="text-center">
                <p className="text-4xl font-black text-ink">{safeProgress}%</p>
                <p className="text-xs font-bold text-slate-400">今日进度</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-4">
          <div>
            <p className="muted-label">Focus</p>
            <h2 className="mt-1 text-2xl font-black text-ink sm:text-3xl">今日学习目标</h2>
            <p className="mt-2 text-sm font-semibold leading-6 text-slate-500">
              完成单词、测验和口语三项小任务，保持学习节奏。
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Stat icon={Flame} label="连续" value={`${streakDays} 天`} tone="text-coral" />
            <Stat icon={Trophy} label="等级" value={level} tone="text-honey" />
            <Stat icon={Sparkles} label="XP" value={xp} tone="text-ocean" />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-500">
              <span>下一级进度</span>
              <span>
                {xp}/{nextLevelXp} XP
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-mint transition-all"
                style={{ width: `${xpProgress}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ icon: Icon, label, value, tone }) {
  return (
    <div className="rounded-lg border border-slate-100 bg-white p-3">
      <Icon className={tone} size={20} strokeWidth={2.5} />
      <p className="mt-2 text-[11px] font-bold text-slate-400">{label}</p>
      <p className="truncate text-sm font-black text-ink">{value}</p>
    </div>
  );
}
