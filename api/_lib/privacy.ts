export interface PrivacyMaskResult {
  maskedText: string;
  hadSensitiveData: boolean;
  maskedTypes: string[];
  notice: string | null;
}

/**
 * Masks 12-digit Aadhaar-like numbers, PAN patterns (AAAAA9999A),
 * OTPs (digits following "otp" / "one time password"), and Indian/10-digit phone numbers
 * BEFORE text is sent to any model.
 */
export function maskSensitiveData(input: string): PrivacyMaskResult {
  let maskedText = input;
  const types = new Set<string>();

  // 1. Mask Aadhaar-like 12-digit numbers (grouped 4-4-4 or continuous 12 digits)
  const aadhaarPattern = /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g;
  if (aadhaarPattern.test(maskedText)) {
    types.add("Aadhaar-like 12-digit number");
    maskedText = maskedText.replace(aadhaarPattern, "[MASKED_AADHAAR]");
  }

  // 2. Mask PAN patterns (AAAAA9999A)
  const panPattern = /\b[A-Z]{5}[0-9]{4}[A-Z]\b/gi;
  if (panPattern.test(maskedText)) {
    types.add("PAN number");
    maskedText = maskedText.replace(panPattern, "[MASKED_PAN]");
  }

  // 3. Mask OTP digits following "otp" or "one time password" or "one-time password"
  const otpPattern = /\b(otp|one[\s-]?time[\s-]?password)(?:\s*(?:is|was|:|=|-|#)?\s*)(\d{4,8})\b/gi;
  if (otpPattern.test(maskedText)) {
    types.add("OTP code");
    maskedText = maskedText.replace(otpPattern, "$1 [MASKED_OTP]");
  }

  // Also mask digits preceded closely by "code" if 4-6 digits in an OTP context
  const otpReversePattern = /\b(\d{4,8})\b(?=\s*(?:is\s+(?:my|the)\s+otp|otp)\b)/gi;
  if (otpReversePattern.test(maskedText)) {
    types.add("OTP code");
    maskedText = maskedText.replace(otpReversePattern, "[MASKED_OTP]");
  }

  // 4. Mask Indian/10-digit phone numbers (with optional +91 / 91 / 0 prefix)
  const phonePattern = /(?:\+91[\s-]?|(?<!\d)91[\s-]?|(?<!\d)0)?\b[6-9]\d{9}\b/g;
  if (phonePattern.test(maskedText)) {
    types.add("phone number");
    maskedText = maskedText.replace(phonePattern, "[MASKED_PHONE]");
  }

  const maskedTypes = Array.from(types);
  const hadSensitiveData = maskedTypes.length > 0;
  const notice = hadSensitiveData
    ? `For your safety, we masked ${maskedTypes.join(", ")} before processing. Please never share Aadhaar numbers, PANs, OTPs, or phone numbers in this chat.`
    : null;

  return {
    maskedText,
    hadSensitiveData,
    maskedTypes,
    notice,
  };
}
