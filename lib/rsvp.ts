/** Tipos e regras das confirmações, usados pelo convite e pelo painel. */

export type PersonType = "adult" | "child"

export type Person = {
  name: string
  type: PersonType
  /** Idade em anos (0 = menos de 1 ano). Só para crianças. */
  age: number | null
}

export type Rsvp = {
  id: string
  created_at: string
  guest_name: string
  guest_type: PersonType
  guest_age: number | null
  attending: boolean
  companions: Person[]
}

export type RsvpInput = Omit<Rsvp, "id" | "created_at">

export const MAX_COMPANIONS = 20
export const MAX_CHILD_AGE = 17
/** Crianças até esta idade (inclusive) entram em "Crianças até 4 anos". */
export const SMALL_CHILD_AGE = 4

export function ageLabel(age: number | null): string {
  if (age === null) return "idade não informada"
  if (age === 0) return "menos de 1 ano"
  return age === 1 ? "1 ano" : `${age} anos`
}

export function describePerson(p: { type: PersonType; age: number | null }): string {
  return p.type === "adult" ? "Adulto" : `Criança · ${ageLabel(p.age)}`
}

function parseAge(raw: unknown): number | null {
  const n = Number.parseInt(String(raw ?? ""), 10)
  if (!Number.isInteger(n) || n < 0 || n > MAX_CHILD_AGE) return null
  return n
}

function parseType(raw: unknown): PersonType {
  return raw === "child" ? "child" : "adult"
}

/**
 * Lê e valida os campos do formulário (convite ou edição no painel).
 * Campos: guest_name, guest_type, guest_age, attending, companions_count,
 * companion_name_i, companion_type_i, companion_age_i.
 */
export function readRsvpForm(
  formData: FormData,
): { ok: true; data: RsvpInput } | { ok: false; message: string } {
  const guestName = String(formData.get("guest_name") ?? "").trim()
  if (guestName.length < 1 || guestName.length > 120) {
    return { ok: false, message: "Por favor, informe um nome válido." }
  }

  const attendingRaw = String(formData.get("attending") ?? "")
  if (attendingRaw !== "yes" && attendingRaw !== "no") {
    return { ok: false, message: "Selecione se vai comparecer." }
  }
  const attending = attendingRaw === "yes"

  const guestType = parseType(formData.get("guest_type"))
  const guestAge = guestType === "child" ? parseAge(formData.get("guest_age")) : null
  if (guestType === "child" && guestAge === null) {
    return { ok: false, message: "Informe a idade da criança." }
  }

  let count = Number.parseInt(String(formData.get("companions_count") ?? "0"), 10)
  if (!Number.isInteger(count) || count < 0) count = 0
  if (count > MAX_COMPANIONS) count = MAX_COMPANIONS
  if (!attending) count = 0

  const companions: Person[] = []
  for (let i = 0; i < count; i++) {
    const name = String(formData.get(`companion_name_${i}`) ?? "")
      .trim()
      .slice(0, 120)
    const type = parseType(formData.get(`companion_type_${i}`))
    const age = type === "child" ? parseAge(formData.get(`companion_age_${i}`)) : null
    if (type === "child" && age === null) {
      return { ok: false, message: `Informe a idade do acompanhante ${i + 1}.` }
    }
    companions.push({ name, type, age })
  }

  return {
    ok: true,
    data: { guest_name: guestName, guest_type: guestType, guest_age: guestAge, attending, companions },
  }
}

/** Garante o formato certo mesmo se algum registro vier incompleto do banco. */
export function normalizeRsvp(row: Record<string, unknown>): Rsvp {
  const companionsRaw = Array.isArray(row.companions) ? row.companions : []
  return {
    id: String(row.id),
    created_at: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at ?? ""),
    guest_name: String(row.guest_name ?? ""),
    guest_type: parseType(row.guest_type),
    guest_age: row.guest_age === null || row.guest_age === undefined ? null : parseAge(row.guest_age),
    attending: Boolean(row.attending),
    companions: companionsRaw.map((c) => {
      const o = (c ?? {}) as Record<string, unknown>
      const type = parseType(o.type)
      return { name: String(o.name ?? ""), type, age: type === "child" ? parseAge(o.age) : null }
    }),
  }
}

export function peopleOf(r: Rsvp): Person[] {
  return [{ name: r.guest_name, type: r.guest_type, age: r.guest_age }, ...r.companions]
}

export function computeStats(rsvps: Rsvp[]) {
  const confirmed = rsvps.filter((r) => r.attending)
  const people = confirmed.flatMap(peopleOf)
  const adults = people.filter((p) => p.type === "adult").length
  const children = people.filter((p) => p.type === "child")
  // Idade não informada conta como "até 4 anos" (não acontece em confirmações novas).
  const smallChildren = children.filter((p) => p.age === null || p.age <= SMALL_CHILD_AGE).length
  return {
    totalPeople: people.length,
    adults,
    smallChildren,
    olderChildren: children.length - smallChildren,
    families: confirmed.length,
  }
}

export function formatConfirmedAt(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ""
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d)
}
