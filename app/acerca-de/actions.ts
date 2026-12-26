"use server";

import { Resend } from "resend";
import {
  CONTACT_ERROR,
  validateContact,
  type ContactInput,
  type ContactResult,
} from "@/lib/contact";

const DEFAULT_FROM = "Arcade Vault <onboarding@resend.dev>";

const FAILURE: ContactResult = { ok: false, error: CONTACT_ERROR };

export async function sendContact(input: ContactInput): Promise<ContactResult> {
  // La acción es un endpoint público: el tipo de `input` no está garantizado.
  const website: unknown = input?.website;
  if (typeof website !== "string") return FAILURE;
  // Honeypot relleno: se finge el éxito para no dar pistas al bot.
  if (website) return { ok: true };

  const data = validateContact(input);
  if (!data) return FAILURE;

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    const missing = [
      !apiKey && "RESEND_API_KEY",
      !to && "CONTACT_TO_EMAIL",
    ].filter(Boolean);
    console.error(`[contacto] Faltan variables de entorno: ${missing.join(", ")}`);
    return FAILURE;
  }

  try {
    const { error } = await new Resend(apiKey).emails.send({
      // `||` y no `??`: una variable declarada pero vacía usa el remitente por defecto.
      from: process.env.CONTACT_FROM_EMAIL || DEFAULT_FROM,
      to,
      replyTo: data.email,
      subject: `[Arcade Vault] Contacto de ${data.name}`,
      text: `Nombre: ${data.name}\nCorreo: ${data.email}\n\n${data.msg}`,
    });
    if (error) {
      console.error(
        `[contacto] Resend rechazó el envío: ${error.name} (${error.statusCode}): ${error.message}`,
      );
      return FAILURE;
    }
  } catch (err) {
    // Solo el tipo: el texto de la excepción podría contener la clave.
    console.error(
      `[contacto] Error al enviar: ${err instanceof Error ? err.name : "desconocido"}`,
    );
    return FAILURE;
  }

  return { ok: true };
}
