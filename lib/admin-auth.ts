import { createHash, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"

/**
 * Login do painel: a senha é DEFAULT_PASSWORD (abaixo), ou ADMIN_PASSWORD se
 * essa variável de ambiente estiver definida na Vercel.
 * Depois de entrar, guardamos num cookie protegido (httpOnly) um resumo da
 * senha — nunca a senha em si. Trocar a senha na Vercel desconecta todo mundo.
 */
export const ADMIN_COOKIE = "helena_admin"

/** Senha padrão do painel. Se ADMIN_PASSWORD existir na Vercel, ela vale no lugar desta. */
const DEFAULT_PASSWORD = "Helen@"

function adminPassword() {
  return process.env.ADMIN_PASSWORD || DEFAULT_PASSWORD
}

function tokenFor(password: string) {
  return createHash("sha256").update(`jardim-da-helena:${password}`).digest("hex")
}

function same(a: string, b: string) {
  const ba = Buffer.from(a)
  const bb = Buffer.from(b)
  return ba.length === bb.length && timingSafeEqual(ba, bb)
}

export function adminConfigured() {
  return Boolean(adminPassword())
}

export function passwordMatches(input: string) {
  return same(tokenFor(input), tokenFor(adminPassword()))
}

export async function setAdminSession() {
  const store = await cookies()
  store.set(ADMIN_COOKIE, tokenFor(adminPassword()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 dias
  })
}

export async function clearAdminSession() {
  const store = await cookies()
  store.delete(ADMIN_COOKIE)
}

export async function isAdmin() {
  const expected = adminPassword()
  const store = await cookies()
  const value = store.get(ADMIN_COOKIE)?.value
  return Boolean(value) && same(value!, tokenFor(expected))
}
