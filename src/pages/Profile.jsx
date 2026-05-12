import { Award, BookMarked, Flame, RotateCcw, Target, X, Zap } from "lucide-react";
import { useState } from "react";
import { resetStudyData } from "../utils/storage.js";

export default function Profile({ data, level, setData }) {
  const [showConfirm, setShowConfirm] = useState(false);
  const nextLevelXp = data.xp < 80 ? 80 : data.xp < 180 ? 180 : data.xp < 360 ? 360 : 600;
  const xpProgress = Math.min(100, Math.round((data.xp / nextLevelXp) * 100));

  const clearData = () => {
    setData(resetStudyData());
    setShowConfirm(false);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <section className="rounded-lg bg-ink p-5 text-white shadow-lift">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-white/60">Profile</p>
            <h2 className="mt-1 text-3xl font-black">个人中心</h2>
            <p className="mt-2 text-sm font-semibold leading-6 text-white/70">
              本地记录你的学习节奏、经验值和掌握进度。
            </p>
          </div>
          <div className="grid h-14 w-14 place-items-center rounded-lg bg-white/10">
            <Award />
          </div>
        </div>

        <div className="mt-6 rounded-lg bg-white/10 p-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-white/65">当前等级</p>
              <p className="mt-1 text-3xl font-black">{level}</p>
            </div>
            <p className="text-sm font-black text-white/75">
              {data.xp}/{nextLevelXp} XP
            </p>
          </div>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/15">
            <div className="h-full rounded-full bg-mint" style={{ width: `${xpProgress}%` }} />
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <ProfileStat
          icon={Flame}
          label="连续打卡"
          value={`${data.streakDays} 天`}
          helper={`累计学习 ${data.totalStudyDays} 天`}
          tone="text-coral"
        />
        <ProfileStat
          icon={BookMarked}
          label="掌握词数"
          value={data.masteredWords.length}
          helper="单词学习页标记认识后统计"
          tone="text-mint"
        />
        <ProfileStat
          icon={Target}
          label="错题数量"
          value={data.mistakes.length}
          helper="完成复习后可移除"
          tone="text-honey"
        />
        <ProfileStat
          icon={Zap}
          label="总 XP"
          value={data.xp}
          helper="学习、测验和口语都会增加"
          tone="text-ocean"
        />
      </section>

      <section className="glass-card mt-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-black text-ink">本地学习数据</h3>
            <p className="mt-1 text-sm font-semibold text-slate-500">
              清空后会重置 XP、错题本、收藏和口语记录。
            </p>
          </div>
          <button type="button" onClick={() => setShowConfirm(true)} className="danger-button">
            <RotateCcw size={18} />
            清空数据
          </button>
        </div>
      </section>

      {showConfirm && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 px-4 backdrop-blur-sm">
          <section className="w-full max-w-sm rounded-lg bg-white p-5 shadow-lift">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="muted-label">Confirm</p>
                <h3 className="mt-1 text-xl font-black text-ink">确认清空数据？</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="grid h-10 w-10 place-items-center rounded-lg bg-slate-100 text-slate-500"
                title="关闭"
              >
                <X size={18} />
              </button>
            </div>
            <p className="mt-3 text-sm font-semibold leading-6 text-slate-500">
              这个操作会删除本机保存的学习天数、XP、收藏、错题和口语记录。
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="icon-button"
              >
                取消
              </button>
              <button type="button" onClick={clearData} className="danger-button">
                确认清空
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function ProfileStat({ icon: Icon, label, value, helper, tone }) {
  return (
    <article className="glass-card">
      <div className="flex items-start gap-3">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-slate-50">
          <Icon className={tone} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-slate-400">{label}</p>
          <p className="mt-1 text-3xl font-black text-ink">{value}</p>
          <p className="mt-1 text-xs font-semibold leading-5 text-slate-500">{helper}</p>
        </div>
      </div>
    </article>
  );
}
