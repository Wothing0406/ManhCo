import { ok } from "@/server/lib/api-response";
import { clearAdminCookie } from "@/server/lib/auth";

export async function POST() {
  const res = ok({ loggedOut: true });
  clearAdminCookie(res);
  return res;
}
