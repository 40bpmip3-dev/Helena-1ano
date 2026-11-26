"use client"

import { Baby, User } from "lucide-react"
import { MAX_CHILD_AGE, type PersonType } from "@/lib/rsvp"

/** Botões Adulto / Criança (controlados). */
export function TypeToggle({
  value,
  onChange,
  size = "md",
}: {
  value: PersonType
  onChange: (t: PersonType) => void
  size?: "sm" | "md"
}) {
  const pad = size === "sm" ? "px-3 py-1.5 text-sm" : "px-4 py-2.5"
  const opt = (t: PersonType, label: string, Icon: typeof User) => (
    <button
      type="button"
      aria-pressed={value === t}
      onClick={() => onChange(t)}
      className={`inline-flex items-center justify-center gap-1.5 rounded-2xl border-2 font-semibold transition-all ${pad} ${
        value === t
          ? "border-primary bg-garden-blush/35 text-garden-deeprose"
          : "border-input bg-background text-muted-foreground hover:border-garden-blush"
      }`}
    >
      <Icon className="size-4" />
      {label}
    </button>
  )
  return (
    <div className="grid grid-cols-2 gap-2">
      {opt("adult", "Adulto", User)}
      {opt("child", "Criança", Baby)}
    </div>
  )
}

/** Seletor de idade para crianças (0 = menos de 1 ano). */
export function AgeSelect({
  value,
  onChange,
  label = "Idade",
  id,
}: {
  value: number | null
  onChange: (age: number | null) => void
  label?: string
  id?: string
}) {
  return (
    <label className="flex items-center gap-2 text-sm font-semibold text-secondary" htmlFor={id}>
      {label}
      <select
        id={id}
        required
        value={value === null ? "" : String(value)}
        onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
        className="flex-1 rounded-2xl border-2 border-input bg-background px-3 py-2 font-normal text-foreground outline-none focus:border-primary"
      >
        <option value="" disabled>
          Selecione
        </option>
        <option value="0">Menos de 1 ano</option>
        {Array.from({ length: MAX_CHILD_AGE }, (_, i) => i + 1).map((a) => (
          <option key={a} value={a}>
            {a === 1 ? "1 ano" : `${a} anos`}
          </option>
        ))}
      </select>
    </label>
  )
}
