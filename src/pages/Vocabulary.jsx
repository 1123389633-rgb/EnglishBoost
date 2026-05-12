import { Award, Bookmark, Check, ChevronLeft, ChevronRight, Layers, X } from "lucide-react";
import { useMemo, useState } from "react";
import WordCard from "../components/WordCard.jsx";
import { words } from "../data/words.js";
import { speakEnglish } from "../services/speechService.js";
import {
  formatNextReview,
  getDueReviewWords,
  getStudyQueue,
  getWordSrsState,
  reviewWordWithSrs,
} from "../utils/srs.js";
import {
  addMistake,
  addXp,
  markWordMastered,
  toggleFavorite,
  updateDailyProgress,
} from "../utils/storage.js";

export default function Vocabulary({ data, setData }) {
  const [index, setIndex] = useState(0);
  const [lastAction, setLastAction] = useState("");
  const [direction, setDirection] = useState("next");
  const [speechMessage, setSpeechMessage] = useState("");
  const dueReviewWords = useMemo(
    () => getDueReviewWords(words, data.wordProgress, data.mistakes),
    [data.wordProgress, data.mistakes],
  );
  const studyQueue = useMemo(
    () => getStudyQueue(words, data.wordProgress, data.mistakes),
    [data.wordProgress, data.mistakes],
  );
  const [mode, setMode] = useState("study");
  const activeQueue = mode === "review" ? dueReviewWords : studyQueue;
  const queue = activeQueue.length > 0 ? activeQueue : studyQueue;
  const word = queue[index % queue.length];
  const isFavorite = data.favorites.includes(word.id);
  const isMastered = data.masteredWords.includes(word.id);
  const srsState = getWordSrsState(data.wordProgress, word.id);
  const isMistakeWord = data.mistakes.some((item) => item.wordId === word.id);

  const goPrev = () => {
    setLastAction("");
    setSpeechMessage("");
    setDirection("prev");
    setIndex((current) => (current - 1 + queue.length) % queue.length);
  };

  const goNext = () => {
    setLastAction("");
    setSpeechMessage("");
    setDirection("next");
    setIndex((current) => (current + 1) % queue.length);
  };

  const handleKnown = () => {
    setData((current) => {
      const next = reviewWordWithSrs(current, word.id, "known");
      const withVocabulary = updateDailyProgress(addXp(next, 6), "vocabulary", 1);
      return mode === "review" ? updateDailyProgress(withVocabulary, "review", 1) : withVocabulary;
    });
    setLastAction("known");
  };

  const handleUnknown = () => {
    setData((current) => {
      const withMistake = addMistake(current, {
        id: `word-${word.id}`,
        type: "word",
        wordId: word.id,
        prompt: word.en,
        answer: word.zh,
        category: word.category,
      });
      const next = reviewWordWithSrs(withMistake, word.id, "unknown");
      const withVocabulary = updateDailyProgress(addXp(next, 2), "vocabulary", 1);
      return mode === "review" ? updateDailyProgress(withVocabulary, "review", 1) : withVocabulary;
    });
    setLastAction("unknown");
  };

  const handleMastered = () => {
    setData((current) => {
      const next = markWordMastered(current, word.id);
      const withVocabulary = updateDailyProgress(addXp(next, 10), "vocabulary", 1);
      return mode === "review" ? updateDailyProgress(withVocabulary, "review", 1) : withVocabulary;
    });
    setLastAction("mastered");
  };

  const handleFavorite = () => {
    setData((current) => toggleFavorite(current, word.id));
    setLastAction(isFavorite ? "unfavorite" : "favorite");
  };

  const handleSpeak = (text) => {
    const result = speakEnglish(text);
    setSpeechMessage(result.ok ? "正在朗读，请跟读练习。" : result.message);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="glass-card flex items-center justify-between">
        <div>
          <p className="muted-label">Vocabulary</p>
          <h2 className="section-title">{mode === "review" ? "今日复习" : "闪卡单词"}</h2>
        </div>
        <div className="rounded-lg bg-white px-3 py-2 text-right shadow-soft">
          <p className="text-xs font-bold text-slate-400">进度</p>
          <p className="font-black text-ink">
            {index + 1}/{queue.length}
          </p>
        </div>
      </div>

      <div className="glass-card space-y-3">
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              setMode("review");
              setIndex(0);
              setLastAction("");
            }}
            className={`chip ${
              mode === "review"
                ? "border-ink bg-ink text-white"
                : "border-slate-200 bg-white text-slate-600 hover:border-ocean"
            }`}
          >
            <Layers size={16} />
            今日复习 {dueReviewWords.length}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("study");
              setIndex(0);
              setLastAction("");
            }}
            className={`chip ${
              mode === "study"
                ? "border-ink bg-ink text-white"
                : "border-slate-200 bg-white text-slate-600 hover:border-ocean"
            }`}
          >
            <Bookmark size={16} />
            全部学习
          </button>
        </div>
        <div className="grid gap-2 sm:grid-cols-4">
          <SrsStat label="熟悉度" value={`${srsState.familiarity}/5`} />
          <SrsStat label="复习次数" value={srsState.reviewCount} />
          <SrsStat label="错误次数" value={srsState.wrongCount} />
          <SrsStat label="下次复习" value={formatNextReview(srsState.nextReviewAt)} />
        </div>
        {isMistakeWord && (
          <p className="rounded-lg bg-coral/10 px-3 py-2 text-sm font-black text-red-700">
            错题本单词：当前复习优先级最高
          </p>
        )}
      </div>

      <WordCard
        key={word.id}
        word={word}
        isFavorite={isFavorite}
        direction={direction}
        onSpeakWord={() => handleSpeak(word.en)}
        onSpeakExample={() => handleSpeak(`${word.en}. ${word.example}`)}
      />

      {speechMessage && (
        <div className="rounded-lg border border-ocean/20 bg-ocean/10 px-4 py-3 text-sm font-black text-ocean shadow-soft">
          {speechMessage}
        </div>
      )}

      {lastAction && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm font-black shadow-soft ${
            lastAction === "known"
              ? "border-leaf/20 bg-leaf/10 text-green-700"
              : lastAction === "unknown"
                ? "border-coral/20 bg-coral/10 text-red-700"
                : "border-honey/30 bg-honey/15 text-amber-700"
          }`}
        >
          {lastAction === "known" && "已标记认识，并增加 XP。"}
          {lastAction === "unknown" && "已加入错题本，1 天后复习。"}
          {lastAction === "mastered" && "已标记掌握，7 天后复习。"}
          {lastAction === "favorite" && "已收藏这个单词。"}
          {lastAction === "unfavorite" && "已取消收藏。"}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <button
          type="button"
          onClick={handleKnown}
          className={`inline-flex h-16 items-center justify-center gap-2 rounded-lg bg-leaf text-base font-black text-white shadow-lift transition hover:bg-green-600 active:scale-[0.98] ${isMastered ? "ring-4 ring-leaf/20" : ""}`}
        >
          <Check size={18} />
          认识
        </button>
        <button
          type="button"
          onClick={handleMastered}
          className={`inline-flex h-16 items-center justify-center gap-2 rounded-lg bg-ink text-base font-black text-white shadow-lift transition hover:bg-slate-800 active:scale-[0.98] ${isMastered ? "ring-4 ring-ink/20" : ""}`}
        >
          <Award size={18} />
          掌握
        </button>
        <button
          type="button"
          onClick={handleUnknown}
          className="inline-flex h-16 items-center justify-center gap-2 rounded-lg bg-coral text-base font-black text-white shadow-lift transition hover:bg-red-500 active:scale-[0.98]"
        >
          <X size={18} />
          不认识
        </button>
        <button
          type="button"
          onClick={handleFavorite}
          className={`inline-flex h-16 items-center justify-center gap-2 rounded-lg border text-base font-black shadow-soft transition active:scale-[0.98] ${isFavorite ? "border-honey bg-honey/15 text-amber-700" : "border-slate-200 bg-white text-slate-700 hover:border-honey"}`}
        >
          <Bookmark size={18} />
          收藏
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={goPrev} className="icon-button h-12">
          <ChevronLeft size={19} />
          上一个
        </button>
        <button type="button" onClick={goNext} className="primary-button h-12">
          下一个
          <ChevronRight size={19} />
        </button>
      </div>
    </div>
  );
}

function SrsStat({ label, value }) {
  return (
    <div className="rounded-lg bg-white p-3 shadow-sm">
      <p className="text-xs font-black text-slate-400">{label}</p>
      <p className="mt-1 truncate text-sm font-black text-ink">{value}</p>
    </div>
  );
}
