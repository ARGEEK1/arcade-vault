// Persistencia mock de sesión y puntuaciones (solo cliente).
// Claves sin versionar: son las del template y esto es un mock.

export interface SessionUser {
  name: string;
}

export interface SavedScore {
  game: string;
  score: number;
  name: string;
  at: number;
}

export const USER_KEY = "av_user";
export const SCORES_KEY = "av_scores";

const listeners = new Set<() => void>();

// Respaldo en memoria si localStorage no está disponible (p. ej. modo privado).
let memoryUser: string | null = null;

function emit() {
  listeners.forEach((l) => l());
}

export function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

/** Snapshot del cliente: el JSON crudo de `av_user` (string comparable por valor). */
export function getUserSnapshot(): string | null {
  try {
    return localStorage.getItem(USER_KEY);
  } catch {
    return memoryUser;
  }
}

/** Snapshot del servidor: nunca hay sesión durante el prerender. */
export function getServerSnapshot(): string | null {
  return null;
}

export function parseUser(raw: string | null): SessionUser | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SessionUser> | null;
    return parsed && typeof parsed.name === "string"
      ? { name: parsed.name }
      : null;
  } catch {
    return null;
  }
}

export function writeUser(user: SessionUser | null): void {
  const raw = user ? JSON.stringify(user) : null;
  try {
    if (raw) localStorage.setItem(USER_KEY, raw);
    else localStorage.removeItem(USER_KEY);
  } catch {
    memoryUser = raw;
  }
  emit();
}

export function appendScore(entry: Omit<SavedScore, "at">): void {
  try {
    const all: SavedScore[] = JSON.parse(
      localStorage.getItem(SCORES_KEY) || "[]",
    );
    all.push({ ...entry, at: Date.now() });
    localStorage.setItem(SCORES_KEY, JSON.stringify(all));
  } catch {
    // Sin persistencia: la app sigue funcionando.
  }
}
