const recognitionConstructor = () => {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
};

export const isSpeechRecognitionSupported = () => Boolean(recognitionConstructor());

export const isSpeechSynthesisSupported = () => {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
};

export function startEnglishRecognition({ onStart, onResult, onError, onEnd }) {
  const Recognition = recognitionConstructor();

  if (!Recognition) {
    globalThis.setTimeout(() => {
      onError?.("当前浏览器不支持语音识别，请使用 Chrome。已为你生成一条模拟识别结果。");
      onResult?.({
        transcript: "I would like to improve my spoken English step by step.",
        isMock: true,
      });
      onEnd?.();
    }, 450);

    return {
      stop: () => {},
      isMock: true,
    };
  }

  const recognition = new Recognition();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => onStart?.();
  recognition.onresult = (event) => {
    const transcript = Array.from(event.results)
      .map((result) => result[0]?.transcript || "")
      .join(" ")
      .trim();

    onResult?.({
      transcript,
      isMock: false,
    });
  };
  recognition.onerror = (event) => {
    const message =
      event.error === "not-allowed"
        ? "麦克风权限被拒绝，请允许浏览器使用麦克风后重试。"
        : `语音识别失败：${event.error || "unknown error"}`;
    onError?.(message);
  };
  recognition.onend = () => onEnd?.();

  try {
    recognition.start();
  } catch {
    onError?.("语音识别启动失败，请稍后重试。");
    onEnd?.();
  }

  return {
    stop: () => recognition.stop(),
    isMock: false,
  };
}

export function speakEnglish(text) {
  if (!isSpeechSynthesisSupported()) {
    return {
      ok: false,
      message: "当前浏览器不支持朗读功能，请使用 Chrome。已进入 mock 播放模式。",
    };
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = 0.88;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);

  return {
    ok: true,
    message: "",
  };
}

export function createPronunciationReport(original, transcript) {
  const originalWords = tokenize(original);
  const spokenWords = tokenize(transcript);
  const spokenSet = new Set(spokenWords);
  const matchedCount = originalWords.filter((word) => spokenSet.has(word)).length;
  const coverage = originalWords.length ? matchedCount / originalWords.length : 0;
  const lengthBalance = originalWords.length
    ? Math.min(spokenWords.length, originalWords.length) / originalWords.length
    : 0;
  const score = Math.round((coverage * 0.78 + lengthBalance * 0.22) * 100);
  const weakWords = originalWords
    .filter((word) => !spokenSet.has(word))
    .filter((word, index, array) => array.indexOf(word) === index)
    .slice(0, 6);

  return {
    original,
    transcript,
    score: Math.min(100, Math.max(0, score)),
    weakWords,
  };
}

function tokenize(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z'\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}
