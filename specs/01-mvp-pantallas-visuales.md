# SPEC 01 — MVP visual de Arcade Vault (5 pantallas)

> **Estado:** Implementado
> **Depende de:** ninguna (el estilo base ya está portado en `app/globals.css` y `app/layout.tsx`)
> **Fecha:** 2026-12-13
> **Objetivo:** Portar a Next.js (App Router, TypeScript) las 5 pantallas de `references/templates/` (biblioteca, detalle, reproductor, auth y salón de la fama) como MVP solo visual, con datos mock y sin ningún juego real.

---

## Por qué existe este spec

`references/templates/` contiene un prototipo en React UMD + Babel (SPA con navegación por estado y hash). El proyecto es Next.js 16 con `cacheComponents: true`. Portar el prototipo a rutas reales deja la base lista para specs posteriores (juegos reales, auth real, base de datos) sin reescribir la navegación.

El CSS ya está portado: `app/globals.css` contiene el contenido de `references/templates/styles.css` bajo `@import "tailwindcss"`. Este spec **no** modifica estilos, salvo que una clase usada por un template falte en `globals.css`.

---

## Alcance

**Dentro:**

- Ruta `/` — Biblioteca: hero, buscador por nombre, chips de categoría, grilla de tarjetas con tilt 3D, estado vacío "NO HAY RESULTADOS".
- Ruta `/juegos/[id]` — Detalle: portada, tags, descripción larga, franja de estadísticas, botones de acción y leaderboard lateral de 10 filas.
- Ruta `/juegos/[id]/jugar` — Reproductor: HUD (jugador, puntuación, vidas, nivel), marco CRT con arena decorativa, pausa, fin de juego y modal de guardar puntuación.
- Ruta `/auth` — Login / crear cuenta con pestañas, acceso como invitado y botones sociales (inertes).
- Ruta `/salon` — Salón de la Fama: pestañas por juego, podio top 3, tabla de 12 filas y fila "tu mejor marca" si hay sesión.
- Navegación global (`Nav` con menú móvil, contador de créditos fijo "03") y footer, en `app/layout.tsx`.
- Sesión mock en `localStorage` (clave `av_user`) y puntuaciones guardadas en `localStorage` (clave `av_scores`).
- Simulación fiel del reproductor: la puntuación sube con un `setInterval` aleatorio, igual que el template.
- Datos mock tipados en TypeScript dentro de `lib/`.
- Página 404 para un `id` de juego inexistente (`notFound()`).

**Fuera de alcance (para specs futuros):**

- Cualquier juego jugable (motor, input, colisiones, canvas).
- Autenticación real (OAuth, contraseñas, cookies, sesiones de servidor).
- Base de datos o API; las puntuaciones reales no se leen de ningún sitio.
- Leer `av_scores` para poblar el leaderboard o el Salón (solo se escribe).
- Funcionalidad de los botones Google / GitHub, "Términos" y "Cuenta".
- Tests automatizados (no hay framework configurado).
- Internacionalización; el texto queda en español como en los templates.
- Rediseño visual: se respeta el diseño de los templates.

---

## Modelo de datos

```ts
// lib/games.ts
export type GameColor = "cyan" | "magenta" | "green" | "yellow";
export type GameCategory = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";

export interface Game {
  id: string; // slug: "bloque-buster", "caida", "serpentina", ...
  title: string;
  short: string;
  long: string;
  cat: GameCategory;
  cover: string; // clase CSS: "cover-bricks", "cover-tetro", ...
  color: GameColor;
  best: number;
  plays: string; // texto preformateado: "12.4K"
}

export const GAMES: Game[]; // 9 juegos, copiados de data.jsx
export const CATS: ("TODOS" | GameCategory)[];
```

```ts
// lib/scores.ts
export interface ScoreRow {
  rank: number;
  name: string;
  score: number;
  date: string; // "DD/MM/2026"
}

export function seededScores(seed: number, count?: number): ScoreRow[]; // determinista, portado de data.jsx
```

```ts
// lib/session.ts — persistencia mock
export interface SessionUser { name: string } // máx. 10 caracteres, mayúsculas
export interface SavedScore { game: string; score: number; name: string; at: number }
// localStorage: "av_user" -> SessionUser | null ; "av_scores" -> SavedScore[]
```

Convenciones:

- Los números se formatean con `toLocaleString("es-ES")`.
- `seededScores` debe devolver lo mismo en servidor y cliente para el mismo seed (evita errores de hidratación).
- Las claves de `localStorage` son las del template, sin versionar (es un mock).

---

## Plan de implementación

Antes del paso 1: leer `node_modules/next/dist/docs/` (rutas dinámicas, `generateStaticParams`, `cacheComponents`, `params` asíncronos) según `AGENTS.md`. Aplicar la skill `/frontend-design` en cualquier ajuste visual (regla de `CLAUDE.md`).

1. **Datos mock.** Crear `lib/games.ts` y `lib/scores.ts` portando `data.jsx` con tipos. Verificación: `npx tsc --noEmit` pasa.
2. **Sesión mock.** Crear `lib/session.ts` y `components/session-provider.tsx` (`"use client"`): contexto con `user`, `login`, `signOut`, `saveScore`, leyendo `localStorage` con `useSyncExternalStore` para evitar mismatch de hidratación. Verificación: el provider compila y no rompe `/`.
3. **Shell global.** Crear `components/nav.tsx` (cliente: enlaces con `next/link`, estado activo por `usePathname`, panel móvil, botón de sesión) y `components/footer.tsx`. Montarlos junto al provider en `app/layout.tsx`, sustituyendo el `<main>` actual de la página. Verificación: `/` muestra Nav y footer; el menú ≡ abre y cierra en móvil.
4. **Biblioteca.** Crear `components/game-card.tsx` (tilt 3D) y `components/library.tsx` (búsqueda + chips + grilla). Reemplazar `app/page.tsx`. Verificación: filtrar por "CAÍDA" deja 1 tarjeta; una búsqueda sin resultados muestra el estado vacío.
5. **Detalle.** Crear `app/juegos/[id]/page.tsx` (componente de servidor, `generateStaticParams` con los 9 ids, `notFound()` si no existe). Verificación: `/juegos/caida` renderiza; `/juegos/xyz` da 404.
6. **Reproductor.** Crear `app/juegos/[id]/jugar/page.tsx` y `components/game-player.tsx` (cliente): HUD, pausa, FIN, modal con input de iniciales (máx. 10, mayúsculas), guardado vía `saveScore`, "JUGAR DE NUEVO" y "VOLVER AL VAULT". Verificación: la puntuación sube sola; PAUSA la detiene; FIN abre el modal.
7. **Auth.** Crear `app/auth/page.tsx` y `components/auth-form.tsx` (cliente): pestañas, campo correo solo en "CREAR CUENTA", submit llama a `login` y redirige a `/`, "JUGAR COMO INVITADO" hace `login(null)` y redirige. Verificación: tras entrar, la Nav muestra el nombre en mayúsculas.
8. **Salón de la Fama.** Crear `app/salon/page.tsx` y `components/hall-of-fame.tsx` (cliente por las pestañas): podio, tabla con animación escalonada, fila "tu mejor marca" solo con sesión. Verificación: cambiar de pestaña cambia podio y tabla; sin sesión no aparece la fila.
9. **Pulido de coherencia.** Revisar que todo enlace interno use rutas reales (`/`, `/juegos/[id]`, `/juegos/[id]/jugar`, `/auth`, `/salon`), que no queden referencias a `window.*` ni hash, y que `next dev` no deje advertencias de hidratación. Verificación: `npm run lint`, `npx tsc --noEmit` y `npm run build` pasan.

---

## Criterios de aceptación

- [x] `npm run lint`, `npx tsc --noEmit` y `npm run build` terminan sin errores.
- [x] Existen las 5 rutas: `/`, `/juegos/[id]`, `/juegos/[id]/jugar`, `/auth`, `/salon`, y cada una renderiza sin errores en consola ni avisos de hidratación.
- [x] `/` muestra 9 tarjetas; el chip "SHOOTER" deja 2 (INVASORES, ROCAS); el chip "VERSUS" deja 1 (DUELO PIXEL).
- [x] Buscar "zzz" en la biblioteca muestra el texto "NO HAY RESULTADOS".
- [x] Pulsar una tarjeta o su botón JUGAR navega a `/juegos/[id]` del juego correspondiente.
- [x] `/juegos/[id]` muestra título, descripción larga, tags, 3 estadísticas y 10 filas de leaderboard; recargar muestra los mismos nombres y puntuaciones.
- [x] `/juegos/inexistente` devuelve la página 404.
- [x] "▶ JUGAR AHORA" navega a `/juegos/[id]/jugar`; "VOLVER AL VAULT" navega a `/`.
- [x] En el reproductor la puntuación aumenta sola; PAUSA la congela y muestra "EN PAUSA"; REANUDAR la retoma.
- [x] FIN abre el modal "FIN DEL JUEGO" con la puntuación final; GUARDAR PUNTUACIÓN muestra "PUNTUACIÓN GUARDADA_" y añade una entrada a `localStorage["av_scores"]` con `game`, `score`, `name` y `at`.
- [x] El input de iniciales fuerza mayúsculas y limita a 10 caracteres.
- [x] "JUGAR DE NUEVO" reinicia puntuación, vidas, nivel y cierra el modal.
- [x] En `/auth`, la pestaña "CREAR CUENTA" muestra el campo de correo y "INICIAR SESIÓN" lo oculta.
- [x] Enviar el formulario con usuario "kai" guarda `av_user = {"name":"KAI"}`, redirige a `/` y la Nav muestra "KAI ▾".
- [x] "JUGAR COMO INVITADO" redirige a `/` y la Nav muestra "Iniciar Sesión".
- [x] Clicar el nombre en la Nav cierra la sesión y borra `av_user`.
- [x] La sesión sobrevive a una recarga de página.
- [x] `/salon` muestra podio (2º, 1º, 3º), 12 filas en la tabla y 9 pestañas, una por juego; la fila "TU MEJOR MARCA" aparece solo con sesión.
- [x] En ancho < 768 px aparece el botón ≡ y el panel lateral lista Biblioteca, Salón de la Fama y Iniciar Sesión/Cuenta.
- [x] El enlace activo de la Nav es "Biblioteca" en `/`, `/juegos/*` y `/juegos/*/jugar`, y "Salón de la Fama" en `/salon`.
- [x] Ningún archivo nuevo usa `window.GAMES`, hash de navegación ni Babel/UMD.

---

## Decisiones tomadas y descartadas

- **Sí:** rutas reales del App Router. Dan URLs compartibles, 404 nativo y aprovechan Next 16.
- **No:** copiar la SPA con estado + hash del template. Desperdicia el framework y habría que deshacerla en el siguiente spec.
- **Sí:** sesión mock en `localStorage` (`av_user`, `av_scores`) con las mismas claves del template. El flujo de login se ve completo sin auth real.
- **No:** cookie mock de servidor ni persistencia nula. La primera es lógica de auth fuera de un MVP visual; la segunda rompe el flujo de login al recargar.
- **Sí:** simulación fiel del reproductor (puntos falsos por `setInterval`). Permite validar HUD, pausa, fin de juego y modal.
- **No:** arena estática. No ejercita los estados del HUD.
- **Sí:** datos en TypeScript (`lib/games.ts`, `lib/scores.ts`), con `seededScores` portado. Mantiene el comportamiento determinista y se puede sustituir por BD más adelante.
- **No:** JSON en `/data`; pierde el generador y obliga a duplicar la lógica.
- **Sí:** `useSyncExternalStore` para leer `localStorage`. Evita errores de hidratación sin `useEffect` + estado.
- **Sí:** detalle y rutas con `generateStaticParams` de los 9 ids, necesario con `cacheComponents` para rutas dinámicas.
- **Sí:** "TU MEJOR MARCA" del Salón sigue siendo el valor derivado del template; no se lee `av_scores`. Se hará cuando existan puntuaciones reales.
- **No:** tocar `globals.css`; el estilo ya está portado y validado en la rama `01-styles`.

---

## Riesgos identificados

| Riesgo | Mitigación |
| --- | --- |
| Error de hidratación al leer `localStorage` en el primer render | Snapshot de servidor `null` en `useSyncExternalStore`; la Nav muestra "Iniciar Sesión" hasta hidratar |
| `cacheComponents` rechaza datos dinámicos sin Suspense (`params`, `usePathname`) | Leer los docs en `node_modules/next/dist/docs/` antes de empezar; `generateStaticParams` en rutas dinámicas y `<Suspense>` donde el build lo exija |
| `Math.random()` en el reproductor y `Date` en render pueden romper el prerender | Mantener el aleatorio solo dentro de `useEffect`/`setInterval` en componentes cliente |
| `localStorage` deshabilitado (modo privado) | `try/catch` en lectura y escritura; la app sigue funcionando sin persistir |
| Clase CSS usada por un template que no esté en `globals.css` | Comprobarlo en el paso 9; añadir solo la clase faltante |

---

## Qué **no** está en este spec

- Ningún juego jugable (motor, input, colisiones).
- Autenticación real, OAuth o cookies de servidor.
- Base de datos, API o puntuaciones reales; `av_scores` solo se escribe.
- Funcionalidad de los botones sociales, términos y página de cuenta.
- Tests automatizados.
- Cambios de diseño respecto a los templates.

Cada uno de estos puntos, si se aborda, va en su propio spec.
