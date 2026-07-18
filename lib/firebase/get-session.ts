// lib/firebase/get-session.ts
import { cookies } from "next/headers";
import { adminAuth } from "./admin";

export async function getSession() {
  const session = (await cookies()).get("session")?.value;
  if (!session) return null;
  try {
    return await adminAuth.verifySessionCookie(session, true);
  } catch {
    return null;
  }
}
