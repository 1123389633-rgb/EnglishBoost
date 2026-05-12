const DAY_MS = 24 * 60 * 60 * 1000;

export const createDefaultWordState = () => ({
  familiarity: 0,
  lastReviewedAt: null,
  nextReviewAt: null,
  reviewCount: 0,
  wrongCount: 0,
});

export const normalizeSrsMap = (value) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};

  return Object.fromEntries(
    Object.entries(value).map(([wordId, state]) => [
      wordId,
      {
        ...createDefaultWordState(),
        ...state,
        familiarity: clampNumber(state?.familiarity, 0, 5),
        reviewCount: Math.max(0, Number(state?.reviewCount) || 0),
        wrongCount: Math.max(0, Number(state?.wrongCount) || 0),
      },
    ]),
  );
};

export const getWordSrsState = (wordProgress = {}, wordId) => ({
  ...createDefaultWordState(),
  ...(wordProgress[wordId] || {}),
});

export const reviewWordWithSrs = (data, wordId, rating) => {
  const currentState = getWordSrsState(data.wordProgress, wordId);
  const now = new Date();
  const config = getRatingConfig(rating);
  const nextState = {
    ...currentState,
    familiarity: clampNumber(currentState.familiarity + config.delta, 0, 5),
    lastReviewedAt: now.toISOString(),
    nextReviewAt: addDays(now, config.days).toISOString(),
    reviewCount: currentState.reviewCount + 1,
    wrongCount: currentState.wrongCount + (rating === "unknown" ? 1 : 0),
  };

  return {
    ...data,
    wordProgress: {
      ...(data.wordProgress || {}),
      [wordId]: nextState,
    },
  };
};

export const getDueReviewWords = (words, wordProgress = {}, mistakes = [], date = new Date()) => {
  const mistakeWordIds = getMistakeWordIds(mistakes);

  return words
    .filter((word) => {
      const state = getWordSrsState(wordProgress, word.id);
      return mistakeWordIds.has(word.id) || isDue(state, date);
    })
    .sort((a, b) => compareReviewPriority(a, b, wordProgress, mistakeWordIds));
};

export const getStudyQueue = (words, wordProgress = {}, mistakes = [], date = new Date()) => {
  const dueWords = getDueReviewWords(words, wordProgress, mistakes, date);
  const dueIds = new Set(dueWords.map((word) => word.id));
  const restWords = words
    .filter((word) => !dueIds.has(word.id))
    .sort((a, b) => {
      const stateA = getWordSrsState(wordProgress, a.id);
      const stateB = getWordSrsState(wordProgress, b.id);
      return stateA.familiarity - stateB.familiarity || stateA.reviewCount - stateB.reviewCount;
    });

  return [...dueWords, ...restWords];
};

export const getDueReviewCount = (words, wordProgress = {}, mistakes = []) => {
  return getDueReviewWords(words, wordProgress, mistakes).length;
};

export const formatNextReview = (nextReviewAt) => {
  if (!nextReviewAt) return "未安排";

  const nextDate = new Date(nextReviewAt);
  const today = new Date();
  const diffDays = Math.ceil((startOfDay(nextDate) - startOfDay(today)) / DAY_MS);

  if (diffDays <= 0) return "今天";
  if (diffDays === 1) return "明天";
  return `${diffDays} 天后`;
};

function getRatingConfig(rating) {
  if (rating === "mastered") return { delta: 2, days: 7 };
  if (rating === "known") return { delta: 1, days: 3 };
  return { delta: -1, days: 1 };
}

function compareReviewPriority(a, b, wordProgress, mistakeWordIds) {
  const aMistake = mistakeWordIds.has(a.id) ? 1 : 0;
  const bMistake = mistakeWordIds.has(b.id) ? 1 : 0;
  if (aMistake !== bMistake) return bMistake - aMistake;

  const stateA = getWordSrsState(wordProgress, a.id);
  const stateB = getWordSrsState(wordProgress, b.id);
  const nextA = stateA.nextReviewAt ? new Date(stateA.nextReviewAt).getTime() : 0;
  const nextB = stateB.nextReviewAt ? new Date(stateB.nextReviewAt).getTime() : 0;

  return (
    nextA - nextB ||
    stateA.familiarity - stateB.familiarity ||
    stateB.wrongCount - stateA.wrongCount ||
    a.en.localeCompare(b.en)
  );
}

function getMistakeWordIds(mistakes) {
  return new Set(mistakes.filter((item) => item.wordId).map((item) => item.wordId));
}

function isDue(state, date) {
  if (!state.nextReviewAt) return false;
  return new Date(state.nextReviewAt).getTime() <= date.getTime();
}

function addDays(date, days) {
  return new Date(date.getTime() + days * DAY_MS);
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function clampNumber(value, min, max) {
  return Math.min(max, Math.max(min, Number(value) || 0));
}
