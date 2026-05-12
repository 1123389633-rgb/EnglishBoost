import {
  BookOpen,
  CheckCircle2,
  ClipboardList,
  MessageCircle,
  PenLine,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { words } from "../data/words.js";
import { addXp, markWordMastered, removeMistake } from "../utils/storage.js";

const filterOptions = [
  { id: "all", label: "全部", icon: ClipboardList },
  { id: "word", label: "单词", icon: BookOpen },
  { id: "sentence", label: "句子", icon: PenLine },
  { id: "speaking", label: "口语表达", icon: MessageCircle },
];

const getCategory = (mistake) => {
  if (mistake.type === "word") return "word";
  if (mistake.type === "speaking") return "speaking";
  return "sentence";
};

export default function Mistakes({ data, setData, onNavigate }) {
  const [practiceId, setPracticeId] = useState("");
  const [filter, setFilter] = useState("all");
  const filteredMistakes =
    filter === "all"
      ? data.mistakes
      : data.mistakes.filter((mistake) => getCategory(mistake) === filter);

  const markMastered = (mistake) => {
    setData((current) => {
      const withoutMistake = removeMistake(current, mistake.id);
      const mastered = mistake.wordId
        ? markWordMastered(withoutMistake, mistake.wordId)
        : withoutMistake;
      return addXp(mastered, 3);
    });
  };

  if (data.mistakes.length === 0) {
    return (
      <div className="mx-auto max-w-2xl">
        <EmptyMistakes onNavigate={onNavigate} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <section className="glass-card flex items-center justify-between">
        <div>
          <p className="muted-label">Mistakes</p>
          <h2 className="section-title">错题本</h2>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            按内容类型复习，掌握后会自动移出列表。
          </p>
        </div>
        <div className="grid h-12 w-12 place-items-center rounded-lg bg-coral/10 text-coral">
          <ClipboardList />
        </div>
      </section>

      <section className="flex gap-2 overflow-x-auto pb-1">
        {filterOptions.map((item) => {
          const Icon = item.icon;
          const active = filter === item.id;
          return (
            <button
              type="button"
              key={item.id}
              onClick={() => setFilter(item.id)}
              className={`chip ${
                active
                  ? "border-ink bg-ink text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-ocean"
              }`}
            >
              <Icon size={16} />
              {item.label}
            </button>
          );
        })}
      </section>

      {filteredMistakes.length === 0 && (
        <section className="glass-card text-center">
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-lg bg-mint/10 text-mint">
            <Sparkles size={38} />
          </div>
          <h3 className="mt-4 text-xl font-black text-ink">这个分类暂时没有错题</h3>
          <p className="mt-2 text-sm font-semibold text-slate-500">
            换一个分类看看，或者继续完成新的练习。
          </p>
        </section>
      )}

      <div className="space-y-3">
        {filteredMistakes.map((mistake) => {
          const word = words.find((item) => item.id === mistake.wordId);
          const practicing = practiceId === mistake.id;
          const category = getCategory(mistake);

          return (
            <article key={mistake.id} className="glass-card">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-black ${
                      category === "word"
                        ? "bg-ocean/10 text-ocean"
                        : category === "speaking"
                          ? "bg-mint/10 text-mint"
                          : "bg-honey/15 text-amber-700"
                    }`}
                  >
                    {category === "word" ? "单词" : category === "speaking" ? "口语表达" : "句子"}
                  </span>
                  <h3 className="mt-3 text-xl font-black text-ink">{mistake.prompt}</h3>
                  <p className="mt-1 text-sm font-semibold text-slate-500">
                    错误次数：{mistake.count || 1}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setPracticeId(practicing ? "" : mistake.id)}
                    className="icon-button"
                  >
                    <RotateCcw size={18} />
                    重新练习
                  </button>
                  <button
                    type="button"
                    onClick={() => markMastered(mistake)}
                    className="success-button"
                  >
                    <CheckCircle2 size={18} />
                    已掌握
                  </button>
                </div>
              </div>

              {practicing && (
                <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50 p-4">
                  {word && (
                    <>
                      <p className="text-sm font-bold text-slate-400">{word.phonetic}</p>
                      <p className="mt-2 font-semibold leading-7 text-ink">{word.example}</p>
                    </>
                  )}
                  <div className="mt-4 rounded-lg bg-white p-3 shadow-sm">
                    <p className="text-xs font-bold text-slate-400">正确答案</p>
                    <p className="mt-1 text-lg font-black text-leaf">{mistake.answer}</p>
                    {mistake.selected && (
                      <p className="mt-1 text-sm font-semibold text-coral">
                        你的选择：{mistake.selected}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

function EmptyMistakes({ onNavigate }) {
  return (
    <section className="glass-card text-center">
      <div className="relative mx-auto h-32 w-40">
        <div className="absolute left-7 top-8 h-20 w-24 rounded-lg bg-ocean/10" />
        <div className="absolute left-12 top-3 grid h-24 w-24 place-items-center rounded-lg bg-white shadow-soft">
          <CheckCircle2 className="text-leaf" size={46} />
        </div>
        <div className="absolute right-2 top-16 h-8 w-8 rounded-lg bg-honey/20" />
        <div className="absolute left-0 top-20 h-7 w-7 rounded-lg bg-mint/20" />
      </div>
      <p className="muted-label mt-2">Mistakes</p>
      <h2 className="mt-1 text-2xl font-black text-ink">错题本是空的</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm font-semibold leading-6 text-slate-500">
        继续学习和测验，系统会自动记录需要复习的内容。
      </p>
      <button type="button" onClick={() => onNavigate("quiz")} className="primary-button mt-5">
        去测验
      </button>
    </section>
  );
}
