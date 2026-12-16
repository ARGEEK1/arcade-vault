# SPEC 02 — Home, Acerca de y biblioteca en `/juegos`

> **Estado:** Implementado
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-16
> **Objetivo:** Añadir la landing en `/` y la pantalla "Acerca de" en `/acerca-de` portadas de `references/templates/home-about/`, y mover la biblioteca de juegos actual de `/` a `/juegos`.

---

## Por qué existe este spec

`references/templates/home-about/` añade dos pantallas al prototipo (`home.jsx`, `about.jsx`) y un `nav.jsx` con 4 enlaces (Inicio, Biblioteca, Salón de la Fama, Acerca de). Hoy `/` es la biblioteca; pasa a ser la landing y la biblioteca se traslada a `/juegos`, que ya es el prefijo de `/juegos/[id]`.

`references/templates/home-about/styles.css` es el CSS completo del prototipo con las clases nuevas del home y about. `app/globals.css` solo contiene las del SPEC 01, así que este spec **sí** añade CSS: únicamente las clases que faltan, copiadas tal cual.

---

## Alcance

**Dentro:**

- Ruta `/` — Home: hero con siluetas flotantes y CTAs, "¿Por qué Arcade Vault?" (4 tarjetas), "Juegos disponibles ahora" (6 mini-tarjetas + "VER TODOS LOS JUEGOS"), franja de estadísticas, "Actividad en vivo" (últimas puntuaciones + top jugadores), "Precios" (plan único + 3 FAQ) y CTA final.
- Ruta `/acerca-de` — Acerca de: misión, 3 destacados, divisor de píxeles, sección de contacto con formulario.
- Ruta `/juegos` — la biblioteca actual (hero + buscador + chips + grilla), sin cambios de diseño.
- Animación `reveal` al entrar en viewport (`IntersectionObserver`) en ambas pantallas.
- Formulario de contacto solo visual: validación de campos vacíos con animación `shake` y terminal de éxito con "ENVIAR OTRO MENSAJE". No envía ni guarda nada.
- Nav (escritorio y panel móvil) con 4 enlaces: Inicio `/`, Biblioteca `/juegos`, Salón de la Fama `/salon`, Acerca de `/acerca-de`. El logo lleva a `/`.
- Actualizar todos los enlaces internos que apuntaban a la biblioteca en `/` para que apunten a `/juegos`.
- Añadir a `app/globals.css` las clases del home y about que falten.

**Fuera de alcance (para specs futuros):**

- Envío real del formulario de contacto, guardado en `localStorage` o backend.
- Datos reales de actividad, ranking o estadísticas (siguen siendo mock).
- Páginas de Términos o Privacidad, y cualquier enlace social.
- Cambios de diseño respecto a los templates.
- Tests automatizados (no hay framework configurado).
- Internacionalización.

---

## Modelo de datos

Este spec no introduce estructuras persistentes. Reutiliza `GAMES` y `seededScores` del SPEC 01. Solo añade datos mock locales del home, tipados dentro del componente o en `lib/home.ts`:

```ts
// lib/home.ts
export interface ActivityRow { player: string; time: string; color: "cyan" | "magenta" | "green" | "yellow" }
export const ACTIVITY: ActivityRow[]; // 7 filas con jugador, "hace N min" y color, copiadas del template
export const TOP_PLAYERS: { rank: number; player: string; score: number }[]; // 5 filas del template
```

Convenciones:

- Las filas de "Últimas puntuaciones" toman el **juego y la puntuación** de `GAMES` (título y `best`), no del template; el jugador, el tiempo y el color vienen de `ACTIVITY`.
- La franja de estadísticas usa `GAMES.length` para la cifra de juegos (hoy 8, "8 JUEGOS") en lugar de "12+"; el resto de textos del template se mantienen.
- Los números se formatean con `toLocaleString("es-ES")`.
- Nada aleatorio ni dependiente de la fecha en el render (evita errores de hidratación y problemas con `cacheComponents`).

---

## Plan de implementación

Antes del paso 1: leer `node_modules/next/dist/docs/` (rutas, `Link`, `cacheComponents`) según `AGENTS.md`. Aplicar la skill `/frontend-design` en cualquier ajuste visual (regla de `CLAUDE.md`).

1. **Mover la biblioteca a `/juegos`.** Crear `app/juegos/page.tsx` con el hero y `<Library />` que hoy están en `app/page.tsx`. Dejar `app/page.tsx` temporalmente con un `redirect("/juegos")` para que `/` siga funcionando. Verificación: `/juegos` se ve igual que la antigua `/`.
2. **Actualizar enlaces a la biblioteca.** Cambiar a `/juegos` los `href="/"` y `router.push("/")` de `app/juegos/[id]/game-detail.tsx`, `components/hall-of-fame.tsx`, `components/game-player.tsx` y `components/auth-form.tsx`. Verificación: `grep -rn 'href="/"\|push("/")' app components` solo deja el logo de la Nav.
3. **CSS.** Comparar `references/templates/home-about/styles.css` con `app/globals.css` y añadir a `globals.css` solo las clases nuevas (`home-*`, `feature-*`, `mini-*`, `stat-*`, `activity-*`, `price-*`, `faq-*`, `about-*`, `contact-*`, `terminal-*`, `reveal`, `shake`, etc.), dentro de `@layer components`. Verificación: `npm run build` pasa y `/juegos` no cambia visualmente.
4. **Nav.** Actualizar `components/nav.tsx`: añadir "Inicio" y "Acerca de", Biblioteca a `/juegos`, logo a `/`. Estado activo: Inicio solo en `/`, Biblioteca en `/juegos` y `/juegos/*`, Salón en `/salon`, Acerca de en `/acerca-de`. Verificación: los 4 enlaces navegan y el activo cambia; el panel móvil lista los mismos 4 más Iniciar Sesión/Cuenta.
5. **Hook `useReveal`.** Crear `components/use-reveal.ts` (cliente) con `IntersectionObserver` (umbral 0.12) que añade la clase `in` a `.reveal`. Verificación: usado en el paso siguiente.
6. **Home.** Crear `lib/home.ts` y `components/home.tsx` (cliente por el reveal) con todas las secciones; los CTAs usan `next/link` (`/juegos`, `/auth`, `/salon`, `/juegos/[id]`). Reemplazar el redirect de `app/page.tsx` por `<Home />`. Verificación: `/` renderiza las 6 secciones y los botones navegan a las rutas correctas.
7. **Acerca de.** Crear `app/acerca-de/page.tsx` y `components/about.tsx` (cliente): misión, destacados, divisor, formulario con validación, `shake` y terminal de éxito. Verificación: enviar vacío sacude el formulario; enviar con datos muestra la terminal con el nombre en mayúsculas.
8. **Pulido y comprobación.** Revisar títulos de metadata de las nuevas rutas, que no queden enlaces rotos, `window.*` ni hash, y que no haya avisos de hidratación. Verificación: `npm run lint`, `npx tsc --noEmit` y `npm run build` pasan; comparar `/` y `/acerca-de` con los templates en Playwright a 1440 px y 390 px.

---

## Criterios de aceptación

- [ ] `npm run lint`, `npx tsc --noEmit` y `npm run build` terminan sin errores.
- [ ] Existen las rutas `/`, `/juegos` y `/acerca-de`, y cada una renderiza sin errores en consola ni avisos de hidratación.
- [ ] `/juegos` muestra el hero, buscador, 5 chips y las 8 tarjetas; el chip "SHOOTER" deja 2 y buscar "zzz" muestra "NO HAY RESULTADOS".
- [ ] `/` muestra el hero con las 3 líneas del título, los botones "EXPLORAR JUEGOS" y "CREAR CUENTA", y las secciones `// 01` a `// 04` más la CTA final.
- [ ] "EXPLORAR JUEGOS", "VER TODOS LOS JUEGOS →" e "INSERTAR MONEDA →" navegan a `/juegos`; "CREAR CUENTA" y "EMPEZAR GRATIS →" navegan a `/auth`; "VER SALÓN →" navega a `/salon`.
- [x] La sección "Juegos disponibles ahora" muestra 6 mini-tarjetas y cada una navega a `/juegos/[id]` de su juego.
- [x] La franja de estadísticas muestra "8" juegos (igual a `GAMES.length`), no "12+".
- [x] "Últimas puntuaciones" muestra 7 filas con título y puntuación tomados de `GAMES`; "Top jugadores" muestra 5 filas con la primera, segunda y tercera destacadas.
- [x] Las secciones con clase `reveal` pasan a visibles al hacer scroll.
- [x] `/acerca-de` muestra misión, 3 destacados, divisor y formulario con los campos NOMBRE, CORREO ELECTRÓNICO y MENSAJE.
- [x] Enviar el formulario con algún campo vacío aplica la animación `shake` y no muestra la terminal.
- [x] Enviar con los 3 campos rellenos (nombre "kai") muestra la terminal con "GRACIAS, KAI." y "ENVIAR OTRO MENSAJE" devuelve el formulario vacío.
- [x] El formulario de contacto no escribe nada en `localStorage` ni hace peticiones de red.
- [x] La Nav muestra Inicio, Biblioteca, Salón de la Fama y Acerca de; el enlace activo es Inicio en `/`, Biblioteca en `/juegos` y `/juegos/*`, Salón en `/salon` y Acerca de en `/acerca-de`.
- [x] El logo navega a `/`.
- [x] Iniciar sesión en `/auth` y "VOLVER AL VAULT" del reproductor redirigen a `/juegos`.
- [x] En ancho < 840 px el panel lateral lista Inicio, Biblioteca, Salón de la Fama, Acerca de e Iniciar Sesión/Cuenta.
- [x] No quedan enlaces internos a la biblioteca apuntando a `/` salvo el logo y "Inicio".
- [x] Ningún archivo nuevo usa `window.GAMES`, hash de navegación ni Babel/UMD.

---

## Decisiones tomadas y descartadas

- **Sí:** `/` = home, `/juegos` = biblioteca, `/acerca-de` = about. Mantiene un único prefijo `/juegos` y las URLs en español como `/salon`.
- **No:** `/about` o `/biblioteca`. Rompen la coherencia de idioma o separan la biblioteca del detalle.
- **Sí:** login y "VOLVER AL VAULT" llevan a `/juegos`. Conserva el comportamiento del SPEC 01 (el usuario cae en la biblioteca).
- **No:** llevarlos a `/`. Cambiaría el flujo existente sin que lo pidiera el usuario.
- **Sí:** formulario de contacto solo visual, igual que el template. Un MVP visual no necesita backend.
- **No:** guardar mensajes en `localStorage`. Datos que nadie lee; el envío real va en otro spec.
- **Sí:** ajustar las cifras al catálogo real (`GAMES.length`, juego y puntuación desde `GAMES`). Evita que el home contradiga la biblioteca.
- **No:** copiar "12+ JUEGOS" literal ni quitar las secciones mock. Lo primero miente al usuario; lo segundo se aleja del diseño de referencia.
- **Sí:** añadir al CSS solo las clases que faltan, en `@layer components`. Respeta el CSS validado del SPEC 01.
- **No:** sustituir `globals.css` por el `styles.css` del template. Pisaría los ajustes de Tailwind y de fuentes ya hechos.
- **Sí:** `redirect("/juegos")` temporal en el paso 1. Deja la app funcional entre pasos.

---

## Riesgos identificados

| Riesgo | Mitigación |
| --- | --- |
| Clases del `styles.css` nuevo chocan con las existentes de `globals.css` (nombres repetidos con valores distintos) | Comparar antes de añadir; solo copiar clases inexistentes y revisar `/juegos`, `/salon` y `/auth` visualmente |
| El reset de Tailwind altera `h1`/`h2`, `input` o `textarea` respecto al template (como ocurrió con `h1` y `input` en el SPEC 01) | Comparar con Playwright contra `arcade-vault-standalone.html` y corregir en `@layer base` |
| `IntersectionObserver` no existe durante el prerender | Usarlo solo dentro de `useEffect` en componentes cliente |
| Secciones `.reveal` quedan invisibles si falla el observer | Mantener el estado inicial del CSS del template y verificar con Playwright haciendo scroll |
| Enlaces a `/` olvidados tras mover la biblioteca | Paso 2 con `grep` explícito y criterio de aceptación dedicado |
| `cacheComponents` rechaza `usePathname` en la Nav sin Suspense | Ya resuelto en el SPEC 01; revisar el build tras tocar `nav.tsx` |

---

## Qué **no** está en este spec

- Envío real, guardado o moderación de mensajes de contacto.
- Datos reales de actividad, ranking o estadísticas.
- Páginas de Términos, Privacidad o redes sociales.
- Cambios de diseño respecto a los templates.
- Tests automatizados.

Cada uno de estos puntos, si se aborda, va en su propio spec.
