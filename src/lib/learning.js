import { quizzes } from "../data/quizzes.js";

export const topicRoutes = {
  "mule-accounts": "/learn/mule-accounts",
  "qr-scams": "/learn/qr-scams",
  impersonation: "/learn/impersonation",
  "task-scams": "/learn/task-scams",
  "message-links": "/learn/message-links",
  "after-scam": "/help",
};

const percent = (item) => Math.round((item.score / item.total) * 100);
const validAttempt = (item) => Number.isInteger(item.score) && Number.isInteger(item.total)
  && item.total > 0 && item.score >= 0 && item.score <= item.total;

export function summarizeLearning(items) {
  const attempts = items.filter(validAttempt);
  const results = quizzes.map((quiz) => {
    const mine = attempts.filter((item) => item.type === "quiz" && item.activityId === quiz.id);
    return {
      ...quiz,
      attempts: mine.length,
      best: mine.length ? Math.max(...mine.map(percent)) : null,
      passed: mine.some((item) => percent(item) >= 75),
    };
  });
  let completedLevels = 0;
  for (const result of results) {
    if (!result.passed) break;
    completedLevels++;
  }
  const games = attempts.filter((item) => item.type === "game");
  const topicCounts = new Map();
  for (const item of attempts.slice(0, 10)) {
    for (const topic of new Set(Array.isArray(item.missedTopics) ? item.missedTopics : [])) {
      if (topicRoutes[topic]) topicCounts.set(topic, (topicCounts.get(topic) || 0) + 1);
    }
  }
  const suggestedTopic = [...topicCounts].sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  return {
    attempts,
    results,
    completedLevels,
    nextQuiz: results[completedLevels] || null,
    game: { attempts: games.length, best: games.length ? Math.max(...games.map(percent)) : null },
    suggestedTopic,
  };
}
