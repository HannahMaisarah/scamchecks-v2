// EMV payment QR payloads use a chain of
// TLV fields -> 2-digit tag, 2-digit length, then the value.
// Example: "000201" = tag 00, length 02, value "01".

export function parseTLV(str) {
  const fields = {};
  let i = 0;
  while (i + 4 <= str.length) {
    const tag = str.slice(i, i + 2);
    const len = parseInt(str.slice(i + 2, i + 4), 10);
    if (!/^\d{2}$/.test(tag) || !Number.isInteger(len) || i + 4 + len > str.length) break;
    fields[tag] = str.slice(i + 4, i + 4 + len);
    i += 4 + len;
  }
  return fields;
}

// EMV QR uses CRC-16/CCITT-FALSE over the complete payload, including "6304".
export function hasValidChecksum(raw) {
  if (!/6304[0-9A-Fa-f]{4}$/.test(raw)) return false;
  let crc = 0xffff;
  for (const char of raw.slice(0, -4)) {
    crc ^= char.charCodeAt(0) << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0") === raw.slice(-4).toUpperCase();
}

// Tags 26-51 hold merchant account info, which itself contains nested TLV.
export function parseDuitNowQR(raw) {
  const top = parseTLV(raw);
  const isEmv = top["00"] === "01";

  let accountInfo = null;
  for (let t = 26; t <= 51; t++) {
    const key = String(t);
    if (top[key]) {
      accountInfo = parseTLV(top[key]);
      break;
    }
  }

  return {
    raw,
    isEmvFormat: isEmv,
    isDynamic: top["01"] === "12", // 11 = static, 12 = dynamic (one-off amount)
    merchantName: top["59"] || null,
    merchantCity: top["60"] || null,
    amount: top["54"] || null,
    currency: top["53"] || null, // 458 = MYR
    countryCode: top["58"] || null,
    appId: accountInfo?.["00"] || null,
    accountRef: accountInfo?.["01"] || accountInfo?.["02"] || null,
    checksumValid: hasValidChecksum(raw),
  };
}
