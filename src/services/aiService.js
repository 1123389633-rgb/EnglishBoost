const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY?.trim();
const OPENAI_MODEL = import.meta.env.VITE_OPENAI_MODEL?.trim() || "gpt-4o-mini";
const RESPONSES_API_URL = "https://api.openai.com/v1/responses";

const feedbackSchema = {
  type: "object",
  properties: {
    corrected_sentence: {
      type: "string",
      description: "A corrected and polished version of the user's English answer.",
    },
    grammar_feedback: {
      type: "string",
      description: "Concise explanation of grammar issues in English or Chinese.",
    },
    natural_expression: {
      type: "string",
      description: "A more natural English expression for the same meaning.",
    },
    vocabulary_suggestion: {
      type: "string",
      description: "Vocabulary or phrase suggestions that fit the scenario.",
    },
    score: {
      type: "integer",
      minimum: 0,
      maximum: 100,
      description: "Overall score for this answer.",
    },
    chinese_explanation: {
      type: "string",
      description: "Chinese explanation for the learner.",
    },
  },
  required: [
    "corrected_sentence",
    "grammar_feedback",
    "natural_expression",
    "vocabulary_suggestion",
    "score",
    "chinese_explanation",
  ],
  additionalProperties: false,
};

export const hasOpenAIKey = () => Boolean(OPENAI_API_KEY);

export async function requestAiFeedback({ answer, scenario }) {
  if (!hasOpenAIKey()) {
    return {
      feedback: createMockFeedback(answer, scenario),
      source: "mock",
    };
  }

  const response = await fetch(RESPONSES_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      store: false,
      temperature: 0.3,
      max_output_tokens: 700,
      input: [
        {
          role: "system",
          content:
            "You are an English speaking and writing coach for Chinese learners. Return only valid JSON that matches the schema. Be practical, encouraging, and concise.",
        },
        {
          role: "user",
          content: [
            "Please evaluate this English answer.",
            `Scenario: ${scenario.name}`,
            `AI question: ${scenario.question}`,
            `User answer: ${answer}`,
            "The JSON must include corrected_sentence, grammar_feedback, natural_expression, vocabulary_suggestion, score, and chinese_explanation.",
          ].join("\n"),
        },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "englishboost_feedback",
          strict: true,
          schema: feedbackSchema,
        },
      },
    }),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response);
    throw new Error(message || "AI feedback request failed.");
  }

  const data = await response.json();
  const feedback = normalizeFeedback(parseFeedback(data), answer, scenario);

  return {
    feedback,
    source: "openai",
    model: data.model || OPENAI_MODEL,
  };
}

function parseFeedback(data) {
  const directText = data.output_text;
  const nestedText = data.output
    ?.flatMap((item) => item.content || [])
    ?.find((content) => content.type === "output_text" || content.text)?.text;
  const text = directText || nestedText;

  if (!text) {
    throw new Error("AI response did not include feedback text.");
  }

  return JSON.parse(text);
}

function normalizeFeedback(feedback, answer, scenario) {
  const fallback = createMockFeedback(answer, scenario);
  const score = Number(feedback.score);

  return {
    corrected_sentence: String(feedback.corrected_sentence || fallback.corrected_sentence),
    grammar_feedback: String(feedback.grammar_feedback || fallback.grammar_feedback),
    natural_expression: String(feedback.natural_expression || fallback.natural_expression),
    vocabulary_suggestion: String(
      feedback.vocabulary_suggestion || fallback.vocabulary_suggestion,
    ),
    score: Number.isFinite(score) ? Math.min(100, Math.max(0, Math.round(score))) : fallback.score,
    chinese_explanation: String(feedback.chinese_explanation || fallback.chinese_explanation),
  };
}

async function getErrorMessage(response) {
  try {
    const data = await response.json();
    return data.error?.message;
  } catch {
    return `${response.status} ${response.statusText}`;
  }
}

function createMockFeedback(answer, scenario) {
  const trimmed = answer.trim();
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  const isShort = wordCount < 8;
  const score = isShort ? 68 : 84;

  return {
    corrected_sentence: isShort
      ? `${trimmed} I would like to explain it with more details.`
      : trimmed.replace(/\bi\b/g, "I"),
    grammar_feedback: isShort
      ? "Your answer is understandable, but it needs a fuller sentence with a clear subject, verb, and detail."
      : "Your structure is clear. Check small grammar points such as articles, tense consistency, and capitalization.",
    natural_expression:
      scenario.id === "embedded"
        ? "I would first reproduce the issue, collect boot logs, and then check timing, power stability, and peripheral initialization."
        : "A more natural way to say it is: I am currently focusing on improving my English for real work conversations.",
    vocabulary_suggestion:
      "Try using phrases like hands-on experience, practical example, improve gradually, or communicate clearly.",
    score,
    chinese_explanation: isShort
      ? "你的回答能表达基本意思，但内容偏短。建议补充具体例子，并使用完整句子。"
      : "整体表达不错，可以继续优化冠词、时态和更自然的搭配。这个反馈来自 mock 模式。",
  };
}
