// Contrato del formulario de contacto, compartido entre cliente y servidor.

export interface ContactInput {
  name: string;
  email: string;
  msg: string;
  website: string; // honeypot: debe llegar vacío
}

export type ContactResult = { ok: true } | { ok: false; error: string };

export const CONTACT_LIMITS = { name: 50, email: 254, msg: 2000 };

export const CONTACT_ERROR =
  "NO SE PUDO ENVIAR EL MENSAJE. INTÉNTALO DE NUEVO.";

export type ContactMessage = Omit<ContactInput, "website">;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Valida datos no confiables. Devuelve los campos recortados (y el nombre sin
 * saltos de línea, porque va en el asunto) o `null` si alguno no es válido.
 */
export function validateContact(input: unknown): ContactMessage | null {
  if (typeof input !== "object" || input === null) return null;
  const { name, email, msg } = input as Record<string, unknown>;
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof msg !== "string"
  ) {
    return null;
  }

  const data = {
    name: name.replace(/[\r\n\u2028\u2029]+/g, " ").trim(),
    email: email.trim(),
    msg: msg.trim(),
  };

  if (!data.name || !data.email || !data.msg) return null;
  if (
    data.name.length > CONTACT_LIMITS.name ||
    data.email.length > CONTACT_LIMITS.email ||
    data.msg.length > CONTACT_LIMITS.msg
  ) {
    return null;
  }
  if (!EMAIL_PATTERN.test(data.email)) return null;

  return data;
}
