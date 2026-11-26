"use server"

import { revalidatePath } from "next/cache"
import { clearAdminSession, isAdmin, passwordMatches, setAdminSession } from "@/lib/admin-auth"
import { deleteRsvpRow, updateRsvpRow } from "@/lib/db"
import { readRsvpForm } from "@/lib/rsvp"

export type LoginState = { error?: string }

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const password = String(formData.get("password") ?? "")
  if (!passwordMatches(password)) {
    // pequena pausa para dificultar tentativas em sequência
    await new Promise((r) => setTimeout(r, 800))
    return { error: "Senha incorreta." }
  }
  await setAdminSession()
  revalidatePath("/convidados")
  return {}
}

export async function logout() {
  await clearAdminSession()
  revalidatePath("/convidados")
}

export type ActionResult = { ok: true } | { ok: false; message: string }

export async function updateRsvp(formData: FormData): Promise<ActionResult> {
  if (!(await isAdmin())) return { ok: false, message: "Sessão expirada. Entre novamente." }

  const id = String(formData.get("id") ?? "")
  if (!id) return { ok: false, message: "Confirmação não encontrada." }

  const parsed = readRsvpForm(formData)
  if (!parsed.ok) return { ok: false, message: parsed.message }

  try {
    await updateRsvpRow(id, parsed.data)
  } catch (error) {
    console.error("RSVP update error:", error)
    return { ok: false, message: "Não foi possível salvar. Tente novamente." }
  }
  revalidatePath("/convidados")
  return { ok: true }
}

export async function deleteRsvp(id: string): Promise<ActionResult> {
  if (!(await isAdmin())) return { ok: false, message: "Sessão expirada. Entre novamente." }
  if (!id) return { ok: false, message: "Confirmação não encontrada." }

  try {
    await deleteRsvpRow(id)
  } catch (error) {
    console.error("RSVP delete error:", error)
    return { ok: false, message: "Não foi possível excluir. Tente novamente." }
  }
  revalidatePath("/convidados")
  return { ok: true }
}
