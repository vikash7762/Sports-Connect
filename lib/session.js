import crypto from "crypto";
import { cookies } from "next/headers";

const WEEK = 7 * 24 * 60 * 60;

function sign(value) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is missing");
  return crypto.createHmac("sha256", secret).update(value).digest("base64url");
}

export async function startSession(email) {
  const body = Buffer.from(JSON.stringify({ email, exp: Date.now() + WEEK * 1000 })).toString("base64url");
  (await cookies()).set("session", `${body}.${sign(body)}`, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: WEEK,
  });
}

export async function getSessionEmail() {
  const [body, signature] = ((await cookies()).get("session")?.value || "").split(".");
  if (!body || !signature) return null;
  const a = Buffer.from(signature);
  const b = Buffer.from(sign(body));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const data = JSON.parse(Buffer.from(body, "base64url").toString());
  return data.exp > Date.now() ? data.email : null;
}