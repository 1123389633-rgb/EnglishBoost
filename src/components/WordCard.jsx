import { Bookmark, BookmarkCheck, Volume2 } from "lucide-react";

export default function WordCard({
  word,
  isFavorite,
  direction = "next",
  onSpeakWord,
  onSpeakExample,
}) {
  return (
    <article
      className={`glass-card min-h-[440px] overflow-hidden ${
        direction === "prev" ? "animate-card-prev" : "animate-card-next"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <span className="rounded-full bg-mint/10 px-3 py-1 text-xs font-black text-mint">
            {word.category}
          </span>
          <h2 className="mt-8 break-words text-6xl font-black leading-none text-ink sm:text-7xl">
            {word.en}
          </h2>
          <p className="mt-3 text-xl font-bold text-slate-500">{word.phonetic}</p>
          <button
            type="button"
            onClick={onSpeakWord}
            className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-ink px-4 text-sm font-black text-white shadow-lift transition hover:bg-slate-800 active:scale-[0.98]"
          >
            <Volume2 size={18} />
            朗读单词
          </button>
        </div>
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white text-slate-600 shadow-soft">
          {isFavorite ? <BookmarkCheck className="text-honey" /> : <Bookmark />}
        </div>
      </div>

      <div className="mt-10 space-y-3">
        <section className="rounded-lg border border-mint/20 bg-mint/10 p-4">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-mint">Meaning</p>
          <p className="mt-2 text-2xl font-black text-ink">{word.zh}</p>
        </section>

        <section className="rounded-lg border border-slate-100 bg-white p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-black text-slate-500">
              <Volume2 size={18} />
              <span>Example</span>
            </div>
            <button
              type="button"
              onClick={onSpeakExample}
              className="rounded-full bg-ocean/10 px-3 py-1 text-xs font-black text-ocean transition hover:bg-ocean/15"
            >
              朗读例句
            </button>
          </div>
          <p className="text-base font-bold leading-7 text-ink">{word.example}</p>
          <p className="mt-2 text-sm font-semibold leading-6 text-slate-500">
            {word.translation}
          </p>
        </section>
      </div>
    </article>
  );
}
