/**
 * Content moderation & XSS/injection safety checks for user-submitted text:
 * Studio calligraphy, order notes, visit requests, and public workshop reviews.
 * Zero external API dependency (runs offline cleanly).
 */

const UNSAFE_MARKUP_PATTERNS: RegExp[] = [
  /<\s*script/i,
  /<\s*iframe/i,
  /<\s*object/i,
  /<\s*embed/i,
  /javascript\s*:/i,
  /data\s*:\s*text\/html/i,
  /\bon(?:error|load|click|mouseover|focus|submit)\s*=/i,
];

// Explicit profanity, vulgar slang, and spam phrases (matched on token boundaries or explicit multi-word phrases)
const DEFAULT_BLOCKED_PHRASES: string[] = [
  "địt",
  "đụ",
  "lồn",
  "cặc",
  "buồi",
  "đéo",
  "vãi lồn",
  "vkl",
  "vcl",
  "đmm",
  "cmm",
  "con đĩ",
  "đồ chó",
  "thằng chó",
  "ngu lồn",
  "mặt lồn",
  "bú cu",
  "fuck",
  "fucking",
  "bitch",
  "cunt",
  "asshole",
  "motherfucker",
  "pornhub",
  "xvideos",
  "cá độ",
  "tài xỉu",
  "bắn cá đổi thưởng",
  "nhà cái uy tín",
  "cho vay nặng lãi",
  "bán dâm",
  "mại dâm",
  "ma túy",
];

// Multi-char abusive abbreviations matched ONLY as standalone words (never inside words like "định", "đồng")
const STANDALONE_ABBREV = ["dm", "dkm", "dmm", "vkl", "vcl", "clmm", "wtf", "stfu", "xxx"];

function normalizeForMatch(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFC")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function containsUnsafeMarkup(text: string): boolean {
  if (!text) return false;
  return UNSAFE_MARKUP_PATTERNS.some((re) => re.test(text));
}

export function checkContentModeration(
  text: string | null | undefined,
  extraBlockedWords: string[] = []
): { ok: true } | { ok: false; reason: string; matchedTerm?: string } {
  if (!text || !text.trim()) return { ok: true };

  if (containsUnsafeMarkup(text)) {
    return {
      ok: false,
      reason: "Nội dung chứa mã kịch bản hoặc ký tự HTML không an toàn.",
    };
  }

  const normalized = normalizeForMatch(text);
  const tokens = normalized
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);

  for (const abbr of STANDALONE_ABBREV) {
    if (tokens.includes(abbr)) {
      return {
        ok: false,
        reason:
          "Nội dung chứa từ ngữ chưa phù hợp thuần phong mỹ tục hoặc thiếu văn minh.",
        matchedTerm: abbr,
      };
    }
  }

  const mergedPhrases = [...DEFAULT_BLOCKED_PHRASES, ...extraBlockedWords]
    .map((w) => normalizeForMatch(w))
    .filter((w) => w.length >= 2);

  for (const phrase of mergedPhrases) {
    if (phrase.includes(" ")) {
      if (normalized.includes(phrase)) {
        return {
          ok: false,
          reason:
            "Nội dung chứa cụm từ không phù hợp thuần phong mỹ tục hoặc quảng cáo bị chặn.",
          matchedTerm: phrase,
        };
      }
    } else {
      // Single token match using exact Unicode word boundaries
      const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const tokenRegex = new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}($|[^\\p{L}\\p{N}])`, "u");
      if (tokenRegex.test(normalized)) {
        return {
          ok: false,
          reason:
            "Nội dung chứa từ ngữ không phù hợp thuần phong mỹ tục hoặc bị hệ thống từ chối.",
          matchedTerm: phrase,
        };
      }
    }
  }

  return { ok: true };
}

export function extractCanvasTexts(canvasStateJson: Record<string, unknown>): string[] {
  const texts: string[] = [];
  const rawLayers = canvasStateJson.textLayers;
  if (Array.isArray(rawLayers)) {
    for (const layer of rawLayers) {
      if (
        layer &&
        typeof layer === "object" &&
        "text" in layer &&
        typeof (layer as { text?: unknown }).text === "string"
      ) {
        texts.push((layer as { text: string }).text);
      }
    }
  }
  const singleLayer = canvasStateJson.textLayer;
  if (
    singleLayer &&
    typeof singleLayer === "object" &&
    "text" in singleLayer &&
    typeof (singleLayer as { text?: unknown }).text === "string"
  ) {
    texts.push((singleLayer as { text: string }).text);
  }
  return texts;
}

export const DEFAULT_ADMIN_BLOCKED_WORDS: string[] = [
  "cá độ",
  "tài xỉu",
  "nhà cái",
  "cho vay nặng lãi",
];
