import test from "node:test";
import assert from "node:assert/strict";
import { analyzeMessage } from "../src/lib/messageChecker.js";

test("high pressure family payment message explains both warning signs", () => {
  const result = analyzeMessage("Hi Mum, I lost my phone. This is my new number. Transfer RM800 urgently.");
  const ids = result.findings.map((item) => item.id);
  assert.ok(ids.includes("family-number"));
  assert.ok(ids.includes("urgency"));
  assert.ok(ids.includes("payment"));
});

test("Malay request for verification code is flagged", () => {
  const result = analyzeMessage("Sila beri kod pengesahan OTP anda segera untuk proses akaun.");
  assert.ok(result.findings.some((item) => item.id === "credentials"));
});

test("a demand to move money to a safe account is highlighted", () => {
  const result = analyzeMessage("I am a bank officer. Move your money to our safe account immediately.");
  assert.ok(result.findings.some((item) => item.id === "safe-account"));
});

test("a link is described as a verification step, not proof of a scam", () => {
  const result = analyzeMessage("Please review the information at https://example.com/details today.");
  assert.ok(result.findings.some((item) => item.id === "link"));
  assert.match(result.limitations, /does not prove/i);
});

test("ordinary message gets no warning findings and no safe verdict", () => {
  const result = analyzeMessage("See you for lunch tomorrow at the usual place.");
  assert.deepEqual(result.findings, []);
  assert.match(result.limitations, /scam may use different words/i);
});

test("a reminder not to share an OTP is not treated as a request for it", () => {
  const result = analyzeMessage("Reminder from our security team: Never share your OTP with anyone.");
  assert.ok(!result.findings.some((item) => item.id === "credentials"));
});

test("short and oversized messages are rejected", () => {
  assert.throws(() => analyzeMessage("hello"));
  assert.throws(() => analyzeMessage("a".repeat(3001)));
});
