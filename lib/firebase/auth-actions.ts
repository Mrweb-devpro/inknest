// lib/firebase/auth-actions.ts
"use client";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { auth, googleProvider, githubProvider } from "./client";

async function createSession(user: import("firebase/auth").User) {
  const idToken = await user.getIdToken();
  await fetch("/api/auth/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
  });
}

export async function signUp(name: string, email: string, password: string) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (name) await updateProfile(cred.user, { displayName: name });
  await createSession(cred.user);
}

export async function logIn(email: string, password: string) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  await createSession(cred.user);
}

export async function logInWithGoogle() {
  const cred = await signInWithPopup(auth, googleProvider);
  await createSession(cred.user);
}

export async function logInWithGitHub() {
  const cred = await signInWithPopup(auth, githubProvider);
  await createSession(cred.user);
}

export async function logOut() {
  await auth.signOut();
  await fetch("/api/auth/session", { method: "DELETE" });
}
