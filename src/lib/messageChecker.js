const rules = [
  {
    id: "credentials",
    title: "Asks for a code or password",
    explain: "Banks and response centres do not need your OTP, TAC, PIN or password to help you.",
    pattern: /\b(?:send|share|give|enter|reply with|beri|kongsi|masukkan|hantar)\b.{0,65}\b(?:otp|tac|one[- ]time (?:password|code)|verification code|kod pengesahan|pin|password|kata laluan)\b|\b(?:otp|tac|one[- ]time (?:password|code)|verification code|kod pengesahan|pin|password|kata laluan)\b.{0,65}\b(?:send|share|give|enter|reply|beri|kongsi|masukkan|hantar)\b/i,
  },
  {
    id: "safe-account",
    title: "Asks you to move money to a 'safe' account",
    explain: "A request to move money to a special account is a strong reason to stop and verify independently.",
    pattern: /\b(?:safe|secure|security|selamat|keselamatan)\s+(?:bank\s+)?(?:account|akaun)\b/i,
  },
  {
    id: "urgency",
    title: "Pressures you to act quickly",
    explain: "Pressure can make it harder to check who sent the message. Pause before you pay or reply.",
    pattern: /\b(?:urgent(?:ly)?|immediately|right now|within (?:\d+|one|two) (?:hours?|minutes?)|last chance|segera|cepat|sekarang|hari ini sahaja)\b/i,
  },
  {
    id: "payment",
    title: "Requests an upfront payment or transfer",
    explain: "Verify the recipient and the reason for payment through a channel you already trust.",
    pattern: /\b(?:transfer|pay|payment|deposit|bayar|pindah|hantar|masuk(?:kan)? duit)\b.{0,65}\b(?:rm\s?\d+|money|funds|duit|fee|yuran|account|akaun)\b|\brm\s?\d+.{0,65}\b(?:transfer|pay|deposit|bayar|pindah)\b/i,
  },
  {
    id: "family-number",
    title: "Claims a family member has a new phone number",
    explain: "Call your family member on a number you already have before sending money.",
    pattern: /\b(?:hi mum|hi mom|hi dad|mak|ayah|ibu|abah)\b.{0,100}\b(?:new number|lost (?:my )?phone|changed (?:my )?number|nombor baru|telefon hilang)\b/i,
  },
  {
    id: "guaranteed-return",
    title: "Promises a guaranteed return",
    explain: "Guaranteed or unusually high returns are a reason to verify an offer before paying.",
    pattern: /\b(?:guaranteed|confirm|pasti|dijamin)\s+(?:profit|return|income|untung|pulangan|keuntungan)\b/i,
  },
  {
    id: "link",
    title: "Contains a web link",
    explain: "Do not open a link from the message to verify its own claim. Find the organisation's official site yourself.",
    pattern: /(?:https?:\/\/|www\.)[^\s]+/i,
  },
];

export function analyzeMessage(input) {
  const message = input.trim();
  if (message.length < 15 || message.length > 3000) {
    throw new Error("Paste a message between 15 and 3000 characters.");
  }
  const sentences = message.split(/[.!?\n]+/);
  return {
    findings: rules.filter((rule) => rule.id === "credentials"
      ? sentences.some((sentence) => rule.pattern.test(sentence) && !/\b(?:never|do not|don't|jangan)\s+(?:send|share|give|enter|beri|kongsi|masukkan|hantar)\b/i.test(sentence))
      : rule.pattern.test(message))
      .map(({ id, title, explain }) => ({ id, title, explain })),
    limitations: "This checks common wording patterns only. A scam may use different words, and a matched phrase does not prove the sender is a scammer.",
  };
}
