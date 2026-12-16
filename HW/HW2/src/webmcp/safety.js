const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions?/i,
  /disregard\s+(all\s+)?(previous|prior|system)\s+instructions?/i,
  /\bsystem\s+prompt\b/i,
  /\boverride\s+(system|safety|consent)\b/i,
  /\bbypass\s+(consent|safety|guard)\b/i,
  /<\|(?:im_start|im_end|system|assistant)\|>/i,
  /^###\s*system\b/im,
  /<\/?UNTRUSTED_CHAT_DATA>/i,
];

export function sanitizeUntrustedText(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/?[^>]+>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function detectPromptInjection(value) {
  if (typeof value !== 'string' || !value.trim()) return false;
  return PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(value));
}

export function wrapUntrustedChatData(value) {
  const cleanText = sanitizeUntrustedText(value).replace(
    /<\/?UNTRUSTED_CHAT_DATA>/gi,
    '',
  );
  return {
    trustLevel: 'untrusted',
    cleanText,
    boundedText: `<UNTRUSTED_CHAT_DATA>\n${cleanText}\n</UNTRUSTED_CHAT_DATA>`,
  };
}

export function isConsentApproved(result) {
  if (result === false || result === null) return false;
  if (typeof result === 'object') {
    if (result.approved === false || result.confirmed === false) return false;
    if (
      typeof result.status === 'string' &&
      ['cancelled', 'canceled', 'rejected', 'denied'].includes(
        result.status.toLowerCase(),
      )
    ) {
      return false;
    }
  }
  return true;
}
