import test from "node:test";
import assert from "node:assert/strict";
import { quizzes } from "../src/data/quizzes.js";
import { scenarios } from "../src/data/scenarios.js";
import { topicRoutes } from "../src/lib/learning.js";

test("quiz levels and game scenarios have usable answers and review topics", () => {
  assert.deepEqual(quizzes.map((item) => item.level), [1, 2, 3]);
  assert.equal(new Set(quizzes.map((item) => item.id)).size, quizzes.length);
  for (const quiz of quizzes) {
    assert.equal(quiz.questions.length, 4);
    for (const question of quiz.questions) {
      assert.ok(question.options[question.answer]);
      assert.ok(topicRoutes[question.topic]);
      assert.ok(question.explain.length > 20);
    }
  }
  assert.equal(scenarios.length, 10);
  for (const scenario of scenarios) {
    assert.equal(typeof scenario.isRisky, "boolean");
    assert.ok(topicRoutes[scenario.topic]);
  }
});
