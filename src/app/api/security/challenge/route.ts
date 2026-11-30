import { ok } from "@/server/lib/api-response";
import { createHumanChallenge } from "@/server/lib/human-challenge";

export const dynamic = "force-dynamic";

export async function GET() {
  const challenge = createHumanChallenge();
  return ok(challenge);
}
