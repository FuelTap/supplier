import { useSyncExternalStore } from "react";

const key = "fueltap-password-reset";
const resendDelay = 300_000;

type ResetSession = { email: string; code: string; resendAt: number };

function snapshot() {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function subscribe(listener: () => void) {
  window.addEventListener(key, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(key, listener);
    window.removeEventListener("storage", listener);
  };
}

export function usePasswordResetSession() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => undefined);
  if (raw === undefined) return undefined;
  try {
    const value = raw ? JSON.parse(raw) : null;
    return value && typeof value.email === "string" && value.email &&
      typeof value.code === "string" && /^\d{0,6}$/.test(value.code) &&
      Number.isFinite(value.resendAt) ? value as ResetSession : null;
  } catch {
    return null;
  }
}

export function saveResetSession(session: ResetSession) {
  sessionStorage.setItem(key, JSON.stringify(session));
  window.dispatchEvent(new Event(key));
}

export function startResetSession(email: string) {
  saveResetSession({ email, code: "", resendAt: Date.now() + resendDelay });
}

export function clearResetSession() {
  sessionStorage.removeItem(key);
  window.dispatchEvent(new Event(key));
}
