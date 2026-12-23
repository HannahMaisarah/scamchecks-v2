// Fictional fixtures for demonstrations. These are not real account or phone reports.
export const demoChecks = {
  account: [
    { label: "Low", value: "990000000001", status: "low" },
    { label: "Medium", value: "990000000002", status: "medium" },
    { label: "High", value: "990000000003", status: "high" },
    { label: "Unidentified", value: "990000000004", status: "unidentified" },
  ],
  phone: [
    { label: "Low", value: "0190000001", status: "low" },
    { label: "Medium", value: "0190000002", status: "medium" },
    { label: "High", value: "0190000003", status: "high" },
    { label: "Unidentified", value: "0190000004", status: "unidentified" },
  ],
  qr: [
    { label: "Low", value: "Demo QR low", status: "low", qrData: { raw: "DEMO-QR-LOW", isEmvFormat: true, checksumValid: true, merchantName: "Demo Shop", merchantCity: "Kuala Lumpur", currency: "458", countryCode: "MY" } },
    { label: "Medium", value: "Demo QR medium", status: "medium", qrData: { raw: "DEMO-QR-MEDIUM", isEmvFormat: true, checksumValid: false, merchantName: "Demo Shop", merchantCity: "Kuala Lumpur", currency: "458", countryCode: "MY" } },
    { label: "High", value: "Demo QR high", status: "high", qrData: { raw: "DEMO-QR-HIGH", isEmvFormat: false, checksumValid: false, merchantName: null, merchantCity: null, currency: "840", countryCode: "US" } },
    { label: "Unidentified", value: "Demo QR unidentified", status: "unidentified", qrData: { raw: "DEMO-QR-UNKNOWN", isEmvFormat: true, checksumValid: true, merchantName: null, merchantCity: null, currency: "458", countryCode: "MY" } },
  ],
};

const explanations = {
  low: "This fictional sample has no warning signs in the demo data. Its recipient has not been verified.",
  medium: "This fictional sample has a warning sign in the demo data. Verify the recipient before paying.",
  high: "This fictional sample has strong warning signs in the demo data. Stop and verify independently.",
  unidentified: "The demo data has no risk information for this fictional sample.",
};

export function getDemoCheck(inputType, value, qrData) {
  const sample = demoChecks[inputType]?.find((item) => inputType === "qr"
    ? item.qrData.raw === qrData?.raw
    : item.value === value.replace(/\D/g, ""));
  if (!sample) return null;
  return {
    status: sample.status,
    reasons: [explanations[sample.status]],
    sources: ["Fictional demo data"],
    limitations: "Demo result only. These identifiers and risk levels are fictional and do not indicate whether a real recipient is safe or fraudulent.",
    recommendations: [
      "Check the account or phone number on the official PDRM Semak Mule portal when applicable.",
      "Confirm the recipient name and amount in your banking app before paying.",
    ],
    demo: true,
  };
}
