import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"
import { getAdminPasswordHash, setAdminPasswordHash } from "@/lib/db"

/**
 * Senha do painel /convidados, nesta ordem de prioridade:
 *  1. a senha alterada pelo próprio painel ("Alterar senha"), guardada no banco
 *     de forma protegida (hash scrypt com sal — a senha em si nunca é salva);
 *  2. a variável ADMIN_PASSWORD na Vercel, se existir;
 *  3. a senha padrão abaixo.
 *
 * Esqueceu a senha alterada? No Neon, rode `DELETE FROM admin_settings;` e a
 * senha volta a ser a padrão (ou a da ADMIN_PASSWORD).
 *
 * Depois do login, o cookie guarda só um resumo derivado da senha atual. Por
 * isso, trocar a senha desconecta automaticamente quem estiver em outro aparelho.
 */
export const ADMIN_COOKIE = "helena_admin"
const DEFAULT_PASSWORD = "Helen@"
export const MIN_PASSWORD_LENGTH = 6

type Secret = { kind: "hash"; value: string } | { kind: "plain"; value: string }

async function currentSecret(): Promise<Secret> {
  try {
    const hash = await getAdminPasswordHash()
    if (hash) return { kind: "hash", value: hash }
  } catch (e) {
    console.error("Não foi possível ler a senha do banco; usando a senha padrão.", e)
  }
  return { kind: "plain", value: process.env.ADMIN_PASSWORD || DEFAULT_PASSWORD }
}

function sha(text: string) {
  return createHash("sha256").update(text).digest("hex")
}

function same(a: string, b: string) {
  const ba = Buffer.from(a)
  const bb = Buffer.from(b)
  return ba.length === bb.length && timingSafeEqual(ba, bb)
}

function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex")
  const key = scryptSync(password, salt, 64).toString("hex")
  return `scrypt:${salt}:${key}`
}

function verifyHash(password: string, stored: string) {
  const [scheme, salt, key] = stored.split(":")
  if (scheme !== "scrypt" || !salt || !key) return false
  return same(scryptSync(password, salt, 64).toString("hex"), key)
}

function sessionToken(secret: Secret) {
  return sha(`jardim-da-helena:${secret.kind}:${secret.value}`)
}

export function adminConfigured() {
  return true
}

export async function passwordMatches(input: string) {
  const secret = await currentSecret()
  return secret.kind === "hash" ? verifyHash(input, secret.value) : same(sha(input), sha(secret.value))
}

export async function setAdminSession() {
  const store = await cookies()
  store.set(ADMIN_COOKIE, sessionToken(await currentSecret()), {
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
  const store = await cookies()
  const value = store.get(ADMIN_COOKIE)?.value
  if (!value) return false
  return same(value, sessionToken(await currentSecret()))
}

/** Grava a nova senha (protegida) no banco. */
export async function changeAdminPassword(newPassword: string) {
  await setAdminPasswordHash(hashPassword(newPassword))
}
