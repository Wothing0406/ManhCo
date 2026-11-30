import { prisma } from "@/server/lib/prisma";
import {
  checkContentModeration,
  DEFAULT_ADMIN_BLOCKED_WORDS,
} from "@/lib/text-moderation";

export class ModerationService {
  static async getExtraBlockedWords(): Promise<string[]> {
    try {
      const setting = await prisma.systemSetting.findUnique({
        where: { key: "blocked_words" },
      });
      const val = setting?.valueJson as { words?: unknown } | null;
      if (val && Array.isArray(val.words)) {
        return val.words.filter((w): w is string => typeof w === "string");
      }
      return DEFAULT_ADMIN_BLOCKED_WORDS;
    } catch {
      return DEFAULT_ADMIN_BLOCKED_WORDS;
    }
  }

  static async assertCleanTexts(
    texts: Array<string | null | undefined>
  ): Promise<{ ok: true } | { ok: false; reason: string }> {
    const extraWords = await this.getExtraBlockedWords();
    for (const t of texts) {
      const res = checkContentModeration(t, extraWords);
      if (!res.ok) {
        return { ok: false, reason: res.reason };
      }
    }
    return { ok: true };
  }
}
