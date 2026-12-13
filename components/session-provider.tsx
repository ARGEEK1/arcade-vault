"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  appendScore,
  getServerSnapshot,
  getUserSnapshot,
  parseUser,
  subscribe,
  writeUser,
  type SavedScore,
  type SessionUser,
} from "@/lib/session";

interface SessionContextValue {
  user: SessionUser | null;
  /** `login(null)` entra como invitado (sin sesión). */
  login: (user: SessionUser | null) => void;
  signOut: () => void;
  saveScore: (entry: Omit<SavedScore, "at">) => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const raw = useSyncExternalStore(
    subscribe,
    getUserSnapshot,
    getServerSnapshot,
  );
  const user = useMemo(() => parseUser(raw), [raw]);

  const login = useCallback((u: SessionUser | null) => writeUser(u), []);
  const signOut = useCallback(() => writeUser(null), []);
  const saveScore = useCallback(
    (entry: Omit<SavedScore, "at">) => appendScore(entry),
    [],
  );

  const value = useMemo(
    () => ({ user, login, signOut, saveScore }),
    [user, login, signOut, saveScore],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error("useSession debe usarse dentro de <SessionProvider>");
  }
  return ctx;
}
