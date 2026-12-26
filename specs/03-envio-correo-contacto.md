# SPEC 03 — Envío real del formulario de contacto con Resend

> **Estado:** Implementado
> **Depende de:** SPEC 02
> **Fecha:** 2026-12-26
> **Objetivo:** Hacer que el formulario de contacto de `/acerca-de` envíe el mensaje por correo al equipo mediante una Server Action y Resend.

---

## Por qué existe este spec

El SPEC 02 dejó el formulario de contacto como solo visual: valida campos vacíos y muestra la terminal de éxito sin enviar nada. Este spec conecta ese formulario a un envío real, sin cambiar su diseño salvo lo necesario para los estados de envío y error.

Es la primera lógica de servidor y la primera dependencia de un servicio externo del proyecto.

---

## Alcance

**Dentro:**

- Server Action que recibe el formulario, valida en servidor y envía el correo con el paquete `resend`.
- Un único correo por envío, al equipo, en texto plano, con `replyTo` igual al correo del visitante.
- Remitente y destinatario configurables por variables de entorno.
- Anti-spam: campo honeypot oculto y longitud máxima por campo.
- Estado "ENVIANDO…" con el botón deshabilitado.
- Mensaje de error bajo el formulario cuando el envío falla, conservando lo escrito.
- La terminal de éxito actual, mostrada solo cuando el envío se confirma.
- `.env.example` versionado, con la excepción correspondiente en `.gitignore`.

**Fuera de alcance (para specs futuros):**

- Verificar un dominio propio en Resend.
- Correo de confirmación al visitante.
- Límite de envíos por IP y captcha.
- Plantilla HTML del correo.
- Guardar los mensajes en base de datos o `localStorage`.
- Configurar las variables de entorno en un hosting y desplegar.
- Tests automatizados (no hay framework configurado).

---

## Modelo de datos

No hay datos persistentes. Se añaden los tipos del intercambio entre formulario y servidor:

```ts
// lib/contact.ts
export interface ContactInput {
  name: string;
  email: string;
  msg: string;
  website: string; // honeypot: debe llegar vacío
}

export type ContactResult = { ok: true } | { ok: false; error: string };

export const CONTACT_LIMITS = { name: 50, email: 254, msg: 2000 };
```

```ts
// app/acerca-de/actions.ts  ("use server")
export async function sendContact(input: ContactInput): Promise<ContactResult>;
```

Variables de entorno (solo servidor, sin prefijo `NEXT_PUBLIC_`):

| Variable | Obligatoria | Valor |
| --- | --- | --- |
| `RESEND_API_KEY` | Sí | Clave de la cuenta de Resend |
| `CONTACT_TO_EMAIL` | Sí | Destinatario. Sin dominio verificado, debe ser el correo de la cuenta de Resend |
| `CONTACT_FROM_EMAIL` | No | Remitente. Por defecto `Arcade Vault <onboarding@resend.dev>` |

Convenciones:

- La validación de servidor recorta espacios, exige los 3 campos, comprueba el formato del correo y aplica `CONTACT_LIMITS`.
- La acción trata cualquier argumento como no confiable: comprueba que cada campo sea una cadena.
- Asunto: `[Arcade Vault] Contacto de <nombre>`, sin saltos de línea en el nombre.
- Cuerpo: nombre, correo y mensaje en texto plano.
- Si `website` llega con contenido, la acción devuelve `{ ok: true }` sin enviar nada.
- Texto de error para el visitante: "NO SE PUDO ENVIAR EL MENSAJE. INTÉNTALO DE NUEVO." El detalle técnico solo va al log del servidor.
- El log no incluye la clave ni el contenido del mensaje.

---

## Plan de implementación

Antes del paso 1: leer en `node_modules/next/dist/docs/` la documentación de Server Actions, variables de entorno y `cacheComponents` según `AGENTS.md`, y la documentación actual del SDK de Resend para Node. Aplicar la skill `/frontend-design` a los estados nuevos (regla de `CLAUDE.md`).

1. **Dependencia y entorno.** Instalar `resend`. Crear `.env.example` con las 3 variables sin valores y añadir `!.env.example` a `.gitignore`. Verificación: `git status` muestra `.env.example` y no muestra `.env.local`; `npm run build` pasa sin clave.
2. **Contrato y validación.** Crear `lib/contact.ts` con tipos, límites y la función de validación. Verificación: `npx tsc --noEmit` pasa.
3. **Server Action.** Crear `app/acerca-de/actions.ts` con `sendContact`: honeypot, validación, lectura de variables dentro de la función y envío. Tratar como fallo tanto el `error` devuelto por el SDK como una excepción y la falta de variables. Verificación: `npm run build` pasa.
4. **Conexión del formulario.** En `components/about.tsx`, llamar a `sendContact` con `useTransition`, mostrar "ENVIANDO…" con el botón deshabilitado y pasar a la terminal solo si `ok` es `true`. Verificación: con `.env.local` configurado, el correo llega.
5. **Errores, límites y honeypot en la interfaz.** Añadir el mensaje de error con `role="alert"`, `maxLength` en los campos y el campo `website` oculto, fuera del orden de tabulación y con `autoComplete="off"`. Añadir a `app/globals.css` solo las clases necesarias. Verificación: sin `RESEND_API_KEY` aparece el error y los campos conservan el texto.

---

## Criterios de aceptación

- [x] `npm run lint`, `npx tsc --noEmit` y `npm run build` terminan sin errores, con y sin `RESEND_API_KEY`.
- [x] Con las variables configuradas, enviar el formulario hace llegar un correo a `CONTACT_TO_EMAIL` con nombre, correo y mensaje en texto plano.
- [x] Al responder ese correo, el destinatario propuesto es el correo del visitante.
- [x] Mientras se envía, el botón muestra "ENVIANDO…" y está deshabilitado; dos clics seguidos generan un solo correo.
- [x] La terminal "GRACIAS, <NOMBRE>." aparece solo después de un envío correcto.
- [x] "ENVIAR OTRO MENSAJE" devuelve el formulario vacío.
- [x] Sin `RESEND_API_KEY`, aparece el mensaje de error, los campos conservan lo escrito y el log del servidor indica qué variable falta.
- [x] Si Resend rechaza el envío (clave inválida), aparece el mensaje de error y no la terminal.
- [x] Enviar con algún campo vacío sigue aplicando `shake` y no llama a la Server Action.
- [x] Los campos no admiten más de 50, 254 y 2000 caracteres, y el servidor rechaza valores más largos.
- [x] Con el campo `website` relleno, se muestra la terminal y no se envía ningún correo.
- [x] El campo `website` no es visible ni alcanzable con el tabulador.
- [x] La clave de Resend no aparece en el bundle del cliente ni en ningún archivo versionado.
- [x] `/acerca-de` no muestra errores en consola ni avisos de hidratación.

---

## Decisiones tomadas y descartadas

- **Sí:** Server Action. No obliga a mantener una API propia y encaja con App Router.
- **No:** Route Handler `POST /api/contacto`. No hay otros clientes que lo consuman.
- **Sí:** remitente `onboarding@resend.dev`, porque todavía no hay dominio verificado. Las direcciones van en variables de entorno para cambiarlas sin tocar código.
- **Sí:** correo solo al equipo, con `replyTo` del visitante.
- **No:** confirmación al visitante. Requiere dominio y permite usar el formulario para escribir a terceros.
- **Sí:** honeypot y límites de longitud, sin servicios adicionales.
- **No:** límite por IP (poco fiable en memoria con serverless) ni captcha (otro servicio y más claves).
- **Sí:** texto plano. No hay que escapar el contenido del visitante.
- **No:** plantilla HTML arcade.
- **Sí:** mostrar error si falta la clave, también en desarrollo.
- **No:** simular el éxito en local. Ocultaría una configuración rota.
- **Sí:** botón "ENVIANDO…" y error bajo el formulario.
- **No:** mover los estados de envío y error dentro de la terminal.
- **Sí:** límites de 50, 254 y 2000 caracteres. Son holgados para un mensaje de contacto.

---

## Riesgos identificados

| Riesgo | Mitigación |
| --- | --- |
| Sin dominio verificado, Resend solo entrega al correo de la propia cuenta | `CONTACT_TO_EMAIL` debe ser ese correo; documentarlo en `.env.example` |
| Un bot que ignore el honeypot agota la cuota de Resend | Riesgo aceptado; límite por IP o captcha en otro spec |
| La clave acaba en el repositorio o en el cliente | `.env.local` ignorado, sin prefijo `NEXT_PUBLIC_`, `.env.example` sin valores |
| La llamada a la acción falla por red antes de devolver resultado | `try/catch` en el cliente que muestra el mismo error |
| La terminal actual afirma "MENSAJE RECIBIDO" aunque el correo termine en spam | Comprobar la bandeja de spam en la primera prueba |

---

## Qué **no** está en este spec

- Dominio propio ni confirmación al visitante.
- Límite por IP, captcha o moderación.
- Plantilla HTML.
- Almacenamiento de mensajes.
- Despliegue y configuración del hosting.
- Tests automatizados.

Cada uno de estos puntos, si se aborda, va en su propio spec.
