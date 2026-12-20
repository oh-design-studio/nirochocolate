export interface CountryCodeOption {
  code: string;
  name: string;
  dialCode: string;
  minDigits: number;
  maxDigits: number;
}

export const COUNTRY_CODES: CountryCodeOption[] = [
  { code: "IN", name: "India", dialCode: "+91", minDigits: 10, maxDigits: 10 },
  { code: "US", name: "United States", dialCode: "+1", minDigits: 10, maxDigits: 10 },
  { code: "GB", name: "United Kingdom", dialCode: "+44", minDigits: 10, maxDigits: 10 },
  { code: "AE", name: "United Arab Emirates", dialCode: "+971", minDigits: 9, maxDigits: 9 },
  { code: "SG", name: "Singapore", dialCode: "+65", minDigits: 8, maxDigits: 8 },
  { code: "AU", name: "Australia", dialCode: "+61", minDigits: 9, maxDigits: 9 },
  { code: "CA", name: "Canada", dialCode: "+1", minDigits: 10, maxDigits: 10 },
  { code: "DE", name: "Germany", dialCode: "+49", minDigits: 10, maxDigits: 11 },
  { code: "FR", name: "France", dialCode: "+33", minDigits: 9, maxDigits: 9 },
  { code: "IT", name: "Italy", dialCode: "+39", minDigits: 9, maxDigits: 10 },
  { code: "ES", name: "Spain", dialCode: "+34", minDigits: 9, maxDigits: 9 },
  { code: "NL", name: "Netherlands", dialCode: "+31", minDigits: 9, maxDigits: 9 },
  { code: "CH", name: "Switzerland", dialCode: "+41", minDigits: 9, maxDigits: 9 },
  { code: "JP", name: "Japan", dialCode: "+81", minDigits: 10, maxDigits: 10 },
  { code: "CN", name: "China", dialCode: "+86", minDigits: 11, maxDigits: 11 },
  { code: "HK", name: "Hong Kong", dialCode: "+852", minDigits: 8, maxDigits: 8 },
  { code: "MY", name: "Malaysia", dialCode: "+60", minDigits: 9, maxDigits: 10 },
  { code: "TH", name: "Thailand", dialCode: "+66", minDigits: 9, maxDigits: 9 },
  { code: "ID", name: "Indonesia", dialCode: "+62", minDigits: 9, maxDigits: 12 },
  { code: "PH", name: "Philippines", dialCode: "+63", minDigits: 10, maxDigits: 10 },
  { code: "SA", name: "Saudi Arabia", dialCode: "+966", minDigits: 9, maxDigits: 9 },
  { code: "QA", name: "Qatar", dialCode: "+974", minDigits: 8, maxDigits: 8 },
  { code: "OM", name: "Oman", dialCode: "+968", minDigits: 8, maxDigits: 8 },
  { code: "KW", name: "Kuwait", dialCode: "+965", minDigits: 8, maxDigits: 8 },
  { code: "BH", name: "Bahrain", dialCode: "+973", minDigits: 8, maxDigits: 8 },
  { code: "NZ", name: "New Zealand", dialCode: "+64", minDigits: 8, maxDigits: 10 },
  { code: "ZA", name: "South Africa", dialCode: "+27", minDigits: 9, maxDigits: 9 },
  { code: "BR", name: "Brazil", dialCode: "+55", minDigits: 10, maxDigits: 11 },
  { code: "MX", name: "Mexico", dialCode: "+52", minDigits: 10, maxDigits: 10 },
  { code: "LK", name: "Sri Lanka", dialCode: "+94", minDigits: 9, maxDigits: 9 },
  { code: "NP", name: "Nepal", dialCode: "+977", minDigits: 10, maxDigits: 10 },
  { code: "BD", name: "Bangladesh", dialCode: "+880", minDigits: 10, maxDigits: 10 },
];

export const DEFAULT_COUNTRY_CODE = "IN";

// Match longest dial codes first (e.g. +971 before +9)
const CODES_BY_LENGTH = [...COUNTRY_CODES].sort(
  (a, b) => b.dialCode.length - a.dialCode.length
);

export function findCountryByCode(code: string): CountryCodeOption {
  return (
    COUNTRY_CODES.find((c) => c.code === code) ?? COUNTRY_CODES[0]
  );
}

export function findCountryByDialCode(dialCode: string): CountryCodeOption {
  return (
    COUNTRY_CODES.find((c) => c.dialCode === dialCode) ?? COUNTRY_CODES[0]
  );
}

export function parsePhoneNumber(raw?: string | null): {
  countryCode: string;
  nationalNumber: string;
} {
  if (!raw) {
    return { countryCode: DEFAULT_COUNTRY_CODE, nationalNumber: "" };
  }

  const compact = raw.replace(/[\s\-()]/g, "");

  if (compact.startsWith("+")) {
    const match = CODES_BY_LENGTH.find((c) => compact.startsWith(c.dialCode));
    if (match) {
      const rest = compact.slice(match.dialCode.length).replace(/\D/g, "");
      return {
        countryCode: match.code,
        nationalNumber: rest.slice(0, match.maxDigits),
      };
    }
  }

  const digits = compact.replace(/\D/g, "");
  return {
    countryCode: DEFAULT_COUNTRY_CODE,
    nationalNumber: digits.slice(0, COUNTRY_CODES[0].maxDigits),
  };
}

export function formatNormalizedPhone(
  countryCode: string,
  nationalNumber: string
): string {
  const digits = nationalNumber.replace(/\D/g, "");
  if (!digits) return "";
  const country = findCountryByCode(countryCode);
  return `${country.dialCode}${digits}`;
}

export type PhoneValidationResult =
  | { valid: true; normalized: string }
  | { valid: false; error: string };

export function validatePhoneNumber(
  raw: string,
  options: { required: boolean }
): PhoneValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    if (options.required) {
      return { valid: false, error: "Phone number is required." };
    }
    return { valid: true, normalized: "" };
  }

  // Reject any letters or unexpected symbols
  const compact = trimmed.replace(/[\s\-()]/g, "");
  if (!/^\+?[0-9]+$/.test(compact)) {
    return {
      valid: false,
      error: "Phone number must contain only digits.",
    };
  }

  // Ensure E.164 format (default to +91 if a bare 10-digit Indian number is sent)
  const normalized = compact.startsWith("+")
    ? compact
    : compact.length === 10
      ? `+91${compact}`
      : `+${compact}`;

  const matched = CODES_BY_LENGTH.find((c) =>
    normalized.startsWith(c.dialCode)
  );

  if (!matched) {
    if (!/^\+[1-9]\d{6,14}$/.test(normalized)) {
      return {
        valid: false,
        error: "Enter a valid phone number with country code.",
      };
    }
    return { valid: true, normalized };
  }

  const nationalDigits = normalized.slice(matched.dialCode.length);

  if (
    nationalDigits.length < matched.minDigits ||
    nationalDigits.length > matched.maxDigits
  ) {
    const expected =
      matched.minDigits === matched.maxDigits
        ? `${matched.minDigits}`
        : `${matched.minDigits}–${matched.maxDigits}`;
    return {
      valid: false,
      error: `Enter a valid ${expected}-digit ${matched.name} phone number.`,
    };
  }

  if (matched.code === "IN" && !/^[6-9]\d{9}$/.test(nationalDigits)) {
    return {
      valid: false,
      error: "Enter a valid 10-digit Indian mobile number starting with 6–9.",
    };
  }

  return { valid: true, normalized };
}
