"use server"

import { revalidatePath } from "next/cache"
import {
  changeAdminPassword,
  clearAdminSession,
  isAdmin,
  MIN_PASSWORD_LENGTH,
  passwordMatches,
  setAdminSession,
} from "@/lib/admin-auth"
import { deleteRsvpRow, updateRsvpRow } from "@/lib/db"
import { readRsvpForm } from "@/lib/rsvp"

export type LoginState = { error?: string }

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const password = String(formData.get("password") ?? "")
  if (!(await passwordMatches(password))) {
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

export type PasswordState = { status: "idle" | "success" | "error"; message?: string }

export async function changePassword(_prev: PasswordState, formData: FormData): Promise<PasswordState> {
  if (!(await isAdmin())) return { status: "error", message: "Sessão expirada. Entre novamente." }

  const current = String(formData.get("current_password") ?? "")
  const next = String(formData.get("new_password") ?? "")
  const confirm = String(formData.get("confirm_password") ?? "")

  if (!(await passwordMatches(current))) {
    await new Promise((r) => setTimeout(r, 800))
    return { status: "error", message: "A senha atual está incorreta." }
  }
  if (next.length < MIN_PASSWORD_LENGTH) {
    return { status: "error", message: `A nova senha precisa ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.` }
  }
  if (next.length > 200) return { status: "error", message: "A nova senha é longa demais." }
  if (next !== confirm) return { status: "error", message: "A confirmação não é igual à nova senha." }
  if (next === current) return { status: "error", message: "A nova senha é igual à atual." }

  try {
    await changeAdminPassword(next)
  } catch (error) {
    console.error("Password change error:", error)
    return { status: "error", message: "Não foi possível salvar a nova senha. Tente novamente." }
  }
  // Renova o login deste aparelho; os outros aparelhos são desconectados.
  await setAdminSession()
  return { status: "success", message: "Senha alterada! Use a nova senha nos próximos acessos." }
}
