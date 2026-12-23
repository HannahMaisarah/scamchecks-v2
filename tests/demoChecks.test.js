import test from "node:test";
import assert from "node:assert/strict";
import { demoChecks, getDemoCheck } from "../src/data/demoChecks.js";

test("every input type has four distinct fictional risk levels", () => {
  for (const type of ["account", "phone", "qr"]) {
    assert.deepEqual(demoChecks[type].map((sample) => sample.status), ["low", "medium", "high", "unidentified"]);
    for (const sample of demoChecks[type]) {
      const result = getDemoCheck(type, sample.value, sample.qrData);
      assert.equal(result.status, sample.status);
      assert.equal(result.demo, true);
    }
  }
});

test("unknown real-world inputs do not receive a fictional rating", () => {
  assert.equal(getDemoCheck("account", "1234567890"), null);
  assert.equal(getDemoCheck("phone", "0123456789"), null);
  assert.equal(getDemoCheck("qr", "anything", { raw: "OTHER" }), null);
});
