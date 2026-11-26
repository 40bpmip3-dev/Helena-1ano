import { neon } from "@neondatabase/serverless"
import { normalizeRsvp, type Rsvp, type RsvpInput } from "@/lib/rsvp"

/**
 * Banco de dados (Neon Postgres). Usado SOMENTE no servidor: o endereço do
 * banco (DATABASE_URL) é colocado automaticamente pela Vercel quando o banco
 * Neon é conectado ao projeto, e nunca vai para o navegador dos convidados.
 */
function sql() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error("Falta a variável DATABASE_URL (conecte o banco Neon ao projeto na Vercel).")
  return neon(url)
}

// Cria a tabela automaticamente no primeiro uso — não precisa rodar SQL à mão.
let ready: Promise<unknown> | null = null
function ensureTable() {
  ready ??= Promise.resolve(
    sql()`
    CREATE TABLE IF NOT EXISTS rsvps (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      created_at timestamptz NOT NULL DEFAULT now(),
      guest_name text NOT NULL,
      guest_type text NOT NULL DEFAULT 'adult' CHECK (guest_type IN ('adult', 'child')),
      guest_age smallint CHECK (guest_age BETWEEN 0 AND 17),
      attending boolean NOT NULL,
      companions jsonb NOT NULL DEFAULT '[]'::jsonb
    )
  `,
  ).catch((e) => {
    ready = null // tenta de novo na próxima vez
    throw e
  })
  return ready
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function insertRsvp(d: RsvpInput) {
  await ensureTable()
  await sql()`
    INSERT INTO rsvps (guest_name, guest_type, guest_age, attending, companions)
    VALUES (${d.guest_name}, ${d.guest_type}, ${d.guest_age}, ${d.attending}, ${JSON.stringify(d.companions)}::jsonb)
  `
}

export async function listRsvps(): Promise<Rsvp[]> {
  await ensureTable()
  const rows = await sql()`SELECT * FROM rsvps ORDER BY created_at DESC`
  return rows.map((row) => normalizeRsvp(row as Record<string, unknown>))
}

export async function updateRsvpRow(id: string, d: RsvpInput) {
  if (!UUID.test(id)) throw new Error("id inválido")
  await ensureTable()
  await sql()`
    UPDATE rsvps
    SET guest_name = ${d.guest_name},
        guest_type = ${d.guest_type},
        guest_age = ${d.guest_age},
        attending = ${d.attending},
        companions = ${JSON.stringify(d.companions)}::jsonb
    WHERE id = ${id}
  `
}

export async function deleteRsvpRow(id: string) {
  if (!UUID.test(id)) throw new Error("id inválido")
  await ensureTable()
  await sql()`DELETE FROM rsvps WHERE id = ${id}`
}

// ---------- Configurações do painel (senha alterada pelo painel) ----------

let settingsReady: Promise<unknown> | null = null
function ensureSettingsTable() {
  settingsReady ??= Promise.resolve(
    sql()`
    CREATE TABLE IF NOT EXISTS admin_settings (
      key text PRIMARY KEY,
      value text NOT NULL,
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `,
  ).catch((e) => {
    settingsReady = null
    throw e
  })
  return settingsReady
}

export async function getAdminPasswordHash(): Promise<string | null> {
  if (!process.env.DATABASE_URL) return null
  await ensureSettingsTable()
  const rows = await sql()`SELECT value FROM admin_settings WHERE key = 'password_hash'`
  return rows.length ? String((rows[0] as Record<string, unknown>).value) : null
}

export async function setAdminPasswordHash(hash: string) {
  await ensureSettingsTable()
  await sql()`
    INSERT INTO admin_settings (key, value, updated_at)
    VALUES ('password_hash', ${hash}, now())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()
  `
}
