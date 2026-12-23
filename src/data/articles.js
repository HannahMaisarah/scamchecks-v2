// Starter content. Later you can move this into the Firestore "content" collection
// so an admin can add articles without changing code.
export const articles = [
  {
    id: "mule-accounts",
    title: "What is a mule account?",
    category: "Scam basics",
    summary: "Why scammers ask you to pay into someone else's account.",
    body: `A mule account is a bank account used to receive and move scam money. The owner might be in on it, or might have sold or lent their account without realising how it would be used.

When a seller or "officer" asks you to pay into a personal account under a different name, that is a warning sign. Always check that the name your banking app shows matches the person or business you expect.`,
    videoUrl: "",
    sourceUrl: "https://www.bnm.gov.my/media/sz0bsep5/amaranscam-ebook-en1.pdf#page=6",
    sourceLabel: "Bank Negara Malaysia",
  },
  {
    id: "qr-scams",
    title: "How QR code payment scams work",
    category: "QR codes",
    summary: "Fake stickers, swapped codes and what to check before you scan.",
    body: `Scammers sometimes stick their own QR code over a real one at a shop or parking machine. When you scan it, your money goes to them instead.

Before you confirm, look at the recipient name your banking app shows. If it does not match the shop, stop and ask the staff.`,
    videoUrl: "",
    sourceUrl: "https://knowledgebase.paynet.my/hc/en-us/articles/49585989620633-How-Do-I-Use-DuitNow-QR",
    sourceLabel: "PayNet",
  },
  {
    id: "impersonation",
    title: "Impersonation scams",
    category: "Social engineering",
    summary: "Fake police, bank officers and couriers who pressure you to act fast.",
    body: `Impersonation scams use fear and urgency. The caller may claim you are involved in a crime, or that your account will be frozen unless you transfer money to a "safe account".

Real officers and banks will never ask you to move money to protect it. Hang up and call the organisation using a number from their official website.`,
    videoUrl: "",
    sourceUrl: "https://www.bnm.gov.my/financial-fraud-alerts",
    sourceLabel: "Bank Negara Malaysia",
  },
  {
    id: "task-scams",
    title: "Why task jobs ask for a deposit",
    category: "Job scams",
    summary: "Easy online work can become a trap when you must pay to continue.",
    body: `Task scams may start with small payments for simple online work, such as liking posts. Later, the organiser asks you to deposit money to unlock more tasks or withdraw your earnings.

Do not pay a deposit to take a job. Verify the employer through its own official contact details and be cautious of offers promising unusually easy income.`,
    videoUrl: "",
    sourceUrl: "https://www.bnm.gov.my/media/sz0bsep5/amaranscam-ebook-en1.pdf#page=8",
    sourceLabel: "Bank Negara Malaysia",
  },
  {
    id: "message-links",
    title: "Check links and requests for codes",
    category: "Messages",
    summary: "A message can look official while taking you to a fake page.",
    body: `A message may claim to be from a bank, courier or government agency and pressure you to open a link. Its logo and sender name are not enough to prove it is genuine.

Open the organisation's official app or type its known website address yourself. Never share an OTP, TAC, PIN or banking password through a message or call.`,
    videoUrl: "",
    sourceUrl: "https://www.abm.org.my/press-releases/customers-urged-to-keep-online-banking-credentials-secure-including-from-artificial-intelligence-applications-ai-apps/",
    sourceLabel: "Association of Banks in Malaysia",
  },
];
