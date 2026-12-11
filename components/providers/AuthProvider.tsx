"use client";

import React, { createContext, useContext, useSyncExternalStore } from "react";
import { verifyDeskCredentials } from "@/lib/auth";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface AuthSnapshot {
  status: AuthStatus;
  email: string | null;
}

interface AuthContextValue extends AuthSnapshot {
  isAuthenticated: boolean;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
}

const AUTH_STORAGE_KEY = "arc_lead_desk_auth_v1";
const SERVER_SNAPSHOT: AuthSnapshot = {
  status: "loading",
  email: null,
};

let clientSnapshot: AuthSnapshot = {
  status: "unauthenticated",
  email: null,
};
let hasLoadedFromStorage = false;
const listeners = new Set<() => void>();

function readFromStorage(): AuthSnapshot {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { authenticated?: boolean; email?: string };
      if (parsed?.authenticated === true && typeof parsed.email === "string" && parsed.email) {
        return { status: "authenticated", email: parsed.email };
      }
    }
  } catch {
    // Ignore corrupted auth storage
  }
  return { status: "unauthenticated", email: null };
}

function getSnapshot(): AuthSnapshot {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  if (!hasLoadedFromStorage) {
    hasLoadedFromStorage = true;
    clientSnapshot = readFromStorage();
  }
  return clientSnapshot;
}

function getServerSnapshot(): AuthSnapshot {
  return SERVER_SNAPSHOT;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === AUTH_STORAGE_KEY) {
      clientSnapshot = readFromStorage();
      listeners.forEach((fn) => fn());
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const login = (emailInput: string, passwordInput: string) => {
    const trimmedEmail = emailInput.trim().toLowerCase();
    if (!trimmedEmail || !passwordInput) {
      return { ok: false, error: "Enter both email and password." };
    }
    if (!verifyDeskCredentials(trimmedEmail, passwordInput)) {
      return { ok: false, error: "Invalid email or password." };
    }

    hasLoadedFromStorage = true;
    clientSnapshot = { status: "authenticated", email: trimmedEmail };
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(
          AUTH_STORAGE_KEY,
          JSON.stringify({ authenticated: true, email: trimmedEmail })
        );
      } catch {
        // Ignore storage quota errors
      }
    }
    notifyListeners();
    return { ok: true };
  };

  const logout = () => {
    hasLoadedFromStorage = true;
    clientSnapshot = { status: "unauthenticated", email: null };
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(AUTH_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
    notifyListeners();
  };

  return (
    <AuthContext.Provider
      value={{
        status: snapshot.status,
        email: snapshot.email,
        isAuthenticated: snapshot.status === "authenticated",
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
