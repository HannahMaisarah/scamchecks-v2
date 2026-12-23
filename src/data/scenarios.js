// "Risky or safer?" game scenarios
export const scenarios = [
  {
    text: "A WhatsApp message from an unknown number: 'Hi Mum, I lost my phone, this is my new number. Can you transfer RM800 urgently?'",
    isRisky: true,
    topic: "impersonation",
    explain: "Classic family impersonation. Call your child on their old number first.",
  },
  {
    text: "At a staffed shop, you confirm the displayed recipient name and amount with the cashier before approving the QR payment in your own banking app.",
    isRisky: false,
    topic: "qr-scams",
    explain: "Checking the recipient and amount with the shop is a safer way to pay.",
  },
  {
    text: "A job offer says you can earn RM300 a day by 'liking' products, but you must first deposit RM100 to unlock tasks.",
    isRisky: true,
    topic: "task-scams",
    explain: "Task scams ask for deposits that grow until you cannot withdraw anything.",
  },
  {
    text: "A parking machine has a QR sticker that looks slightly peeled at the edges, placed over another code.",
    isRisky: true,
    topic: "qr-scams",
    explain: "Stickers placed over original codes are a common QR swap trick.",
  },
  {
    text: "Your friend asks you to split dinner. You call the number you already have for them and confirm the amount before paying their saved DuitNow ID.",
    isRisky: false,
    topic: "impersonation",
    explain: "Confirming through a trusted contact and checking the payee are safer steps.",
  },
  {
    text: "A caller claiming to be your bank asks for the OTP just sent to your phone so they can stop fraud.",
    isRisky: true,
    topic: "impersonation",
    explain: "Do not share an OTP. Hang up and call the bank using its official number.",
  },
  {
    text: "You receive a link saying your parcel is held until you pay a small fee. You open the courier's official app yourself to check the delivery.",
    isRisky: false,
    topic: "message-links",
    explain: "Using an official app you opened yourself avoids trusting the message's link.",
  },
  {
    text: "An investment chat promises guaranteed returns if you transfer money to a personal bank account tonight.",
    isRisky: true,
    topic: "mule-accounts",
    explain: "Guaranteed returns, pressure and a personal account are warning signs.",
  },
  {
    text: "A seller shows you a screenshot saying their account has no scam reports, but the payee name in your bank is different from the seller's business.",
    isRisky: true,
    topic: "mule-accounts",
    explain: "A screenshot can be edited, and no report is not proof of safety. Verify the seller and payee.",
  },
  {
    text: "After scanning a QR at a café, you notice your banking app shows a different business name. You stop and ask staff before approving.",
    isRisky: false,
    topic: "qr-scams",
    explain: "Stopping when the recipient does not match protects you from a possible QR swap.",
  },
];
