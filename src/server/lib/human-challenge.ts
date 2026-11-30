import crypto from "crypto";

function getChallengeSecret(): string {
  return (
    process.env.ADMIN_JWT_SECRET ||
    process.env.INTERNAL_API_KEY ||
    "manhco_dongthinh_challenge_secret_v1"
  );
}

function signPayload(payload: string): string {
  return crypto
    .createHmac("sha256", getChallengeSecret())
    .update(payload)
    .digest("hex");
}

export function createHumanChallenge(): {
  question: string;
  token: string;
} {
  const a = Math.floor(Math.random() * 8) + 2; // 2..9
  const b = Math.floor(Math.random() * 8) + 1; // 1..8
  const answer = a + b;
  const exp = Date.now() + 15 * 60 * 1000;
  const nonce = crypto.randomBytes(6).toString("hex");
  const raw = `${answer}.${exp}.${nonce}`;
  const sig = signPayload(raw);
  const token = Buffer.from(`${raw}.${sig}`, "utf8").toString("base64url");
  return {
    question: `${a} + ${b} = ?`,
    token,
  };
}

export function verifyHumanChallenge(
  token: string | undefined,
  answer: number | undefined
): { ok: boolean; reason?: string } {
  if (!token || typeof answer !== "number" || !Number.isFinite(answer)) {
    return { ok: false, reason: "Vui lòng trả lời phép tính xác nhận chống spam đơn ảo." };
  }
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const parts = decoded.split(".");
    if (parts.length !== 4) {
      return { ok: false, reason: "Mã xác nhận chống bot không hợp lệ." };
    }
    const [expectedAnsStr, expStr, nonce, sig] = parts;
    const raw = `${expectedAnsStr}.${expStr}.${nonce}`;
    const expectedSig = signPayload(raw);
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (
      sigBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expectedBuf)
    ) {
      return { ok: false, reason: "Chữ ký xác nhận không hợp lệ." };
    }
    if (Date.now() > Number(expStr)) {
      return { ok: false, reason: "Phiên xác nhận đã hết hạn, vui lòng làm mới phép tính." };
    }
    if (Number(expectedAnsStr) !== answer) {
      return { ok: false, reason: "Kết quả phép tính xác nhận chưa đúng. Vui lòng nhập lại." };
    }
    return { ok: true };
  } catch {
    return { ok: false, reason: "Không xác minh được mã chống bot." };
  }
}
