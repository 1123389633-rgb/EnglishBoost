import { normalizeSrsMap, reviewWordWithSrs } from "./srs.js";

const STORAGE_KEY = "englishboost.study.v1";

export const todayKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const createDefaultData = () => ({
  createdAt: todayKey(),
  activeDates: [],
  streakDays: 0,
  totalStudyDays: 0,
  xp: 0,
  masteredWords: [],
  wordProgress: {},
  favorites: [],
  mistakes: [],
  speakingLogs: [],
  daily: {
    date: todayKey(),
    vocabulary: 0,
    review: 0,
    quiz: 0,
    speaking: 0,
  },
});

const normalizeArray = (value) => (Array.isArray(value) ? value : []);

export const levelFromXp = (xp = 0) => {
  if (xp >= 600) return "C1 Confident";
  if (xp >= 360) return "B2 Builder";
  if (xp >= 180) return "B1 Explorer";
  if (xp >= 80) return "A2 Climber";
  return "A1 Starter";
};

export const calculateStreak = (dates) => {
  const dateSet = new Set(dates);
  let cursor = new Date();
  let streak = 0;

  while (dateSet.has(todayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
};

export const loadStudyData = () => {
  const fallback = createDefaultData();

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw);
    const daily =
      parsed.daily?.date === todayKey()
        ? { ...fallback.daily, ...parsed.daily }
        : fallback.daily;
    const activeDates = normalizeArray(parsed.activeDates);

    return {
      ...fallback,
      ...parsed,
      activeDates,
      streakDays: calculateStreak(activeDates),
      totalStudyDays: activeDates.length,
      masteredWords: normalizeArray(parsed.masteredWords),
      wordProgress: normalizeSrsMap(parsed.wordProgress),
      favorites: normalizeArray(parsed.favorites),
      mistakes: normalizeArray(parsed.mistakes),
      speakingLogs: normalizeArray(parsed.speakingLogs),
      daily,
    };
  } catch (error) {
    console.warn("EnglishBoost localStorage data was reset.", error);
    return fallback;
  }
};

export const saveStudyData = (data) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const resetStudyData = () => {
  const freshData = createDefaultData();
  saveStudyData(freshData);
  return freshData;
};

export const recordActivity = (data) => {
  const currentDate = todayKey();
  const activeDates = data.activeDates.includes(currentDate)
    ? data.activeDates
    : [...data.activeDates, currentDate];

  return {
    ...data,
    activeDates,
    streakDays: calculateStreak(activeDates),
    totalStudyDays: activeDates.length,
    daily:
      data.daily?.date === currentDate
        ? data.daily
        : { date: currentDate, vocabulary: 0, review: 0, quiz: 0, speaking: 0 },
  };
};

export const addXp = (data, amount) => ({
  ...recordActivity(data),
  xp: Math.max(0, data.xp + amount),
});

export const addMistake = (data, mistake) => {
  const current = data.mistakes.find((item) => item.id === mistake.id);
  const mistakes = current
    ? data.mistakes.map((item) =>
        item.id === mistake.id
          ? {
              ...item,
              ...mistake,
              count: (item.count || 1) + 1,
              updatedAt: new Date().toISOString(),
            }
          : item,
      )
    : [
        {
          ...mistake,
          count: 1,
          createdAt: new Date().toISOString(),
        },
        ...data.mistakes,
      ];

  return {
    ...recordActivity(data),
    mistakes,
  };
};

export const removeMistake = (data, mistakeId) => ({
  ...data,
  mistakes: data.mistakes.filter((item) => item.id !== mistakeId),
});

export const markWordMastered = (data, wordId) => ({
  ...reviewWordWithSrs(recordActivity(data), wordId, "mastered"),
  masteredWords: data.masteredWords.includes(wordId)
    ? data.masteredWords
    : [...data.masteredWords, wordId],
  mistakes: data.mistakes.filter((item) => item.wordId !== wordId),
});

export const toggleFavorite = (data, wordId) => ({
  ...data,
  favorites: data.favorites.includes(wordId)
    ? data.favorites.filter((id) => id !== wordId)
    : [...data.favorites, wordId],
});

export const updateDailyProgress = (data, key, amount = 1) => {
  const activeData = recordActivity(data);
  const daily = activeData.daily || {
    date: todayKey(),
    vocabulary: 0,
    review: 0,
    quiz: 0,
    speaking: 0,
  };

  return {
    ...activeData,
    daily: {
      ...daily,
      [key]: (daily[key] || 0) + amount,
    },
  };
};
