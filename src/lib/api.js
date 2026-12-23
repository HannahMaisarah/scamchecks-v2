import { auth } from "./firebase";
import { getApprovedReport } from "../services/reports";
import { getDemoCheck } from "../data/demoChecks";

const API_URL = import.meta.env.VITE_API_URL;

// A format check cannot establish whether a payee is genuine.
export function localAssess({ inputType, qrData }) {
  const reasons = [];
  const sources = [];
  let warning = false;

  if (inputType === "qr" && qrData) {
    sources.push("QR image decoded on your device");
    const addWarning = (message) => { reasons.push(message); warning = true; };
    if (!qrData.isEmvFormat) addWarning("This QR code does not have the expected EMV payment format.");
    if (qrData.isEmvFormat && !qrData.checksumValid) addWarning("The QR payment checksum is missing or invalid.");
    if (qrData.isEmvFormat && !qrData.merchantName) addWarning("No recipient name was found in the QR payment data.");
    if (qrData.currency && qrData.currency !== "458") addWarning("The QR currency is not MYR.");
    if (qrData.countryCode && qrData.countryCode !== "MY") addWarning("The QR country code is not Malaysia.");
    if (qrData.amount) reasons.push(`The QR code specifies ${qrData.amount} ${qrData.currency === "458" ? "MYR" : "in its stated currency"}. Check the amount in your banking app.`);
    if (reasons.length === 0) reasons.push("The QR payment structure passed the checks available here. The recipient has not been verified.");
  } else {
    reasons.push("No official scam-report database is connected to this check.");
  }

  return {
    status: warning ? "caution" : "unverified",
    reasons,
    sources,
    limitations: "No official police database is connected. A clean-looking number or QR code does not prove the recipient is safe.",
    recommendations: [
      inputType === "qr" ? "If the QR payment shows an account or phone number, check it on the official PDRM Semak Mule portal." : "Check the account or phone number on the official PDRM Semak Mule portal.",
      "Confirm the recipient name and amount in your banking app before paying.",
      "If the request feels suspicious, contact the person through a channel you already trust.",
    ],
  };
}

export async function assessRisk({ inputType, value, qrData }) {
  const demoResult = getDemoCheck(inputType, value, qrData);
  if (demoResult) return demoResult;
  let result;
  if (!API_URL) {
    result = localAssess({ inputType, qrData });
  } else {
    const headers = { "Content-Type": "application/json" };
    const user = auth?.currentUser;
    if (user) headers.Authorization = `Bearer ${await user.getIdToken()}`;
    const res = await fetch(`${API_URL}/assess`, {
      method: "POST",
      headers,
      body: JSON.stringify({ input_type: inputType, value, qr_data: qrData ?? null }),
    });
    if (!res.ok) throw new Error("The check service could not be reached. Please try again.");
    result = await res.json();
  }

  if (!["account", "phone"].includes(inputType)) return result;
  try {
    const match = await getApprovedReport(inputType, value);
    if (match) {
      return {
        ...result,
        status: "caution",
        reasons: [`This number has ${match.approvedCount} admin-reviewed community report(s).`],
        sources: ["Admin-reviewed community reports"],
        limitations: "These reports were reviewed by ScamCheck admins, not verified by police. Check the official PDRM portal too.",
      };
    }
    if (import.meta.env.VITE_FIREBASE_PROJECT_ID) {
      return {
        ...result,
        reasons: ["No approved community report was found for this number."],
        sources: ["Admin-reviewed community reports (no match)"],
        limitations: "No official police database is connected. A missing community report does not prove the recipient is safe.",
      };
    }
    return result;
  } catch {
    return {
      ...result,
      reasons: ["The community report lookup is unavailable right now."],
      limitations: "No report result could be retrieved. Check the official PDRM portal before paying.",
    };
  }
}
