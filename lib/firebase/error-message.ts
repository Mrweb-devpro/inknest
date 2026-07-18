// lib/firebase/error-messages.ts
export function firebaseAuthErrorMessage(err: unknown): string {
  const code = (err as { code?: string })?.code ?? "";

  const messages: Record<string, string> = {
    "auth/email-already-in-use":
      "That email is already registered — try logging in instead.",
    "auth/invalid-email": "That email address doesn't look right.",
    "auth/user-not-found": "No account found with that email.",
    "auth/wrong-password": "Incorrect password. Try again or reset it.",
    "auth/invalid-credential": "Incorrect email or password.",
    "auth/weak-password": "Password should be at least 8 characters.",
    "auth/too-many-requests":
      "Too many attempts — wait a moment and try again.",
    "auth/popup-closed-by-user": "Sign-in was cancelled.",
    "auth/network-request-failed":
      "You appear to be offline. Check your connection.",
  };

  return messages[code] ?? "Something went wrong. Please try again.";
}
