import { CheckCircle2, Lightbulb, RotateCcw, Trophy, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { words } from "../data/words.js";
import { reviewWordWithSrs } from "../utils/srs.js";
import { addMistake, addXp, updateDailyProgress } from "../utils/storage.js";

const buildQuestions = () =>
  words.slice(0, 6).map((word, index) => {
    const distractors = words
      .filter((item) => item.id !== word.id)
      .slice(index, index + 3)
      .map((item) => item.zh);

    const choices = [word.zh, ...distractors].sort((a, b) => a.localeCompare(b, "zh-CN"));

    return {
      id: `quiz-${word.id}`,
      word,
      prompt: `"${word.en}" 最合适的中文意思是？`,
      choices,
      answer: word.zh,
    };
  });

export default function Quiz({ data, setData }) {
  const questions = useMemo(() => buildQuestions(), []);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState("");
  const [results, setResults] = useState([]);
  const [finished, setFinished] = useState(false);
  const question = questions[currentIndex];
  const score = results.filter((item) => item.correct).length;

  const selectAnswer = (choice) => {
    if (selected || finished) return;

    const correct = choice === question.answer;
    setSelected(choice);
    setResults((current) => [
      ...current,
      {
        id: question.id,
        correct,
      },
    ]);

    setData((current) => {
      const reviewed = reviewWordWithSrs(
        current,
        question.word.id,
        correct ? "known" : "unknown",
      );

      if (correct) return reviewed;

      return addMistake(reviewed, {
          id: question.id,
          type: "quiz",
          wordId: question.word.id,
          prompt: question.prompt,
          answer: question.answer,
          selected: choice,
          category: question.word.category,
        });
    });
  };

  const nextQuestion = () => {
    if (currentIndex === questions.length - 1) {
      setFinished(true);
      setData((current) => updateDailyProgress(addXp(current, 30), "quiz", 1));
      return;
    }
    setCurrentIndex((current) => current + 1);
    setSelected("");
  };

  const restart = () => {
    setCurrentIndex(0);
    setSelected("");
    setResults([]);
    setFinished(false);
  };

  if (finished) {
    const percent = Math.round((score / questions.length) * 100);

    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <section className="glass-card text-center">
          <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-honey/15 text-honey">
            <Trophy size={48} />
          </div>
          <p className="muted-label mt-5">Quiz Complete</p>
          <h2 className="mt-1 text-5xl font-black text-ink">
            {score}/{questions.length}
          </h2>
          <div className="mx-auto mt-4 h-3 max-w-xs overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-mint" style={{ width: `${percent}%` }} />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-500">
            正确率 {percent}%，已获得 30 XP，错误题目已自动进入错题本。
          </p>
        </section>
        <button type="button" onClick={restart} className="primary-button w-full">
          <RotateCcw size={18} />
          再练一组
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <section className="glass-card">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="muted-label">Daily Quiz</p>
            <h2 className="section-title">每日测验</h2>
          </div>
          <p className="rounded-full bg-ocean/10 px-3 py-1 text-sm font-black text-ocean">
            {currentIndex + 1}/{questions.length}
          </p>
        </div>

        <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-ocean transition-all"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>

        <div className="rounded-lg bg-white p-5 shadow-soft">
          <p className="text-sm font-black text-slate-400">Choose the answer</p>
          <p className="mt-2 text-2xl font-black leading-9 text-ink">{question.prompt}</p>
        </div>

        <div className="mt-5 grid gap-3">
          {question.choices.map((choice) => {
            const isChosen = selected === choice;
            const isCorrect = selected && choice === question.answer;
            const isWrong = isChosen && choice !== question.answer;
            return (
              <button
                type="button"
                key={choice}
                onClick={() => selectAnswer(choice)}
                className={`flex min-h-16 items-center justify-between rounded-lg border px-4 py-3 text-left text-sm font-black shadow-sm transition ${
                  isCorrect
                    ? "border-leaf bg-leaf/15 text-green-700"
                    : isWrong
                      ? "border-coral bg-coral/15 text-red-700"
                      : isChosen
                        ? "border-ocean bg-ocean/10 text-ocean"
                        : "border-slate-200 bg-white text-ink hover:border-ocean/50"
                }`}
              >
                <span>{choice}</span>
                {isCorrect && <CheckCircle2 size={20} />}
                {isWrong && <XCircle size={20} />}
              </button>
            );
          })}
        </div>

        {selected && (
          <div
            className={`mt-4 rounded-lg border p-4 ${
              selected === question.answer
                ? "border-leaf/30 bg-leaf/10"
                : "border-coral/30 bg-coral/10"
            }`}
          >
            <div className="flex items-start gap-3">
              {selected === question.answer ? (
                <CheckCircle2 className="mt-0.5 shrink-0 text-leaf" />
              ) : (
                <XCircle className="mt-0.5 shrink-0 text-coral" />
              )}
              <div>
                <p className="font-black text-ink">
                  {selected === question.answer ? "回答正确" : "回答错误"}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-600">
                  正确答案：{question.answer}
                </p>
              </div>
            </div>
            <div className="mt-4 rounded-lg bg-white p-3">
              <div className="mb-2 flex items-center gap-2 text-sm font-black text-slate-400">
                <Lightbulb size={17} />
                <span>答案解析</span>
              </div>
              <p className="text-sm font-semibold leading-6 text-slate-600">
                {question.word.example}
              </p>
            </div>
          </div>
        )}
      </section>

      <button
        type="button"
        onClick={nextQuestion}
        disabled={!selected}
        className="primary-button w-full disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
      >
        {currentIndex === questions.length - 1 ? "完成测验" : "下一题"}
      </button>
    </div>
  );
}
