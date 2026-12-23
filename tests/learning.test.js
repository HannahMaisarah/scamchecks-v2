import test from "node:test";
import assert from "node:assert/strict";
import { summarizeLearning } from "../src/lib/learning.js";

test("levels advance only when the previous level is passed", () => {
  const progress = summarizeLearning([
    { type: "quiz", activityId: "decisions-3", score: 4, total: 4 },
    { type: "quiz", activityId: "basics-1", score: 3, total: 4 },
  ]);
  assert.equal(progress.completedLevels, 1);
  assert.equal(progress.nextQuiz.id, "patterns-2");
});

test("personal scoreboard keeps best percentages and a practice topic", () => {
  const progress = summarizeLearning([
    { type: "quiz", activityId: "basics-1", score: 2, total: 4, missedTopics: ["qr-scams"] },
    { type: "quiz", activityId: "basics-1", score: 4, total: 4, missedTopics: [] },
    { type: "game", activityId: "scam-or-legit", score: 7, total: 10, missedTopics: ["qr-scams"] },
  ]);
  assert.equal(progress.results[0].best, 100);
  assert.equal(progress.results[0].attempts, 2);
  assert.equal(progress.game.best, 70);
  assert.equal(progress.suggestedTopic, "qr-scams");
});

test("old or invalid progress does not invent a score", () => {
  const progress = summarizeLearning([{ type: "quiz", activityId: "basics-1", score: 0, total: 0 }]);
  assert.equal(progress.results[0].best, null);
  assert.equal(progress.completedLevels, 0);
});
