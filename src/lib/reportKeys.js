export function normalizeIndicator(type, value) {
  if (!["account", "phone"].includes(type)) throw new Error("Choose a bank account or phone number.");
  const input = value.trim();
  if (type === "account" && !/^\d{6,20}$/.test(input)) throw new Error("Enter an account number with 6 to 20 digits.");
  if (type === "phone" && (!/^\+?[\d\s()-]+$/.test(input) || !/^\d{9,15}$/.test(input.replace(/\D/g, "")))) {
    throw new Error("Enter a phone number with 9 to 15 digits.");
  }
  const digits = input.replace(/\D/g, "");
  // Treat Malaysian local and +60 forms of the same phone number as one key.
  return type === "phone" && /^0\d{9,10}$/.test(digits) ? `60${digits.slice(1)}` : digits;
}

export function maskIndicator(value) {
  return `•••• ${value.slice(-4)}`;
}

export async function indicatorId(type, value) {
  const normalized = normalizeIndicator(type, value);
  const bytes = new TextEncoder().encode(`${type}:${normalized}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
