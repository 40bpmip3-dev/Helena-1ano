"use server"

import { insertRsvp } from "@/lib/db"
import { readRsvpForm } from "@/lib/rsvp"

export type RsvpState = {
  status: "idle" | "success" | "error"
  message?: string
}

export async function submitRsvp(_prevState: RsvpState, formData: FormData): Promise<RsvpState> {
  const parsed = readRsvpForm(formData)
  if (!parsed.ok) return { status: "error", message: parsed.message }

  try {
    await insertRsvp(parsed.data)
  } catch (error) {
    console.error("RSVP insert error:", error)
    return {
      status: "error",
      message: "Não foi possível salvar sua confirmação. Tente novamente em instantes.",
    }
  }

  return {
    status: "success",
    message: parsed.data.attending
      ? "Presença confirmada! Mal podemos esperar para te ver."
      : "Obrigado por avisar! Sentiremos sua falta.",
  }
}
