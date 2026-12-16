// Datos mock del Home (SPEC 02). El juego y la puntuación de cada fila de
// actividad se toman de GAMES en el componente; aquí solo va lo demás.
export type NeonColor = "cyan" | "magenta" | "green" | "yellow";

export interface ActivityRow {
  player: string;
  time: string;
  color: NeonColor;
}

export interface TopPlayer {
  rank: number;
  player: string;
  score: number;
}

export const ACTIVITY: ActivityRow[] = [
  { player: "NEONFOX", time: "hace 2 min", color: "magenta" },
  { player: "PX_KAI", time: "hace 5 min", color: "yellow" },
  { player: "Z3R0COOL", time: "hace 8 min", color: "green" },
  { player: "VAULT_07", time: "hace 12 min", color: "cyan" },
  { player: "GLITCHA", time: "hace 18 min", color: "cyan" },
  { player: "ARKADYA", time: "hace 24 min", color: "green" },
  { player: "CYBER_LU", time: "hace 31 min", color: "yellow" },
];

export const TOP_PLAYERS: TopPlayer[] = [
  { rank: 1, player: "NEONFOX", score: 312840 },
  { rank: 2, player: "PX_KAI", score: 248110 },
  { rank: 3, player: "M00NRYU", score: 196720 },
  { rank: 4, player: "VAULT_07", score: 154300 },
  { rank: 5, player: "GLITCHA", score: 138900 },
];
