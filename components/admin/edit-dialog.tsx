"use client"

import { useEffect, useState } from "react"
import { Loader2, Trash2, UserPlus, X } from "lucide-react"
import { updateRsvp } from "@/app/convidados/actions"
import { AgeSelect, TypeToggle } from "@/components/person-inputs"
import { MAX_COMPANIONS, type Person, type PersonType, type Rsvp } from "@/lib/rsvp"

const inputClass =
  "w-full rounded-2xl border-2 border-input bg-background px-4 py-2.5 text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary"

export function EditDialog({
  rsvp,
  onClose,
  onSaved,
}: {
  rsvp: Rsvp
  onClose: () => void
  onSaved: (name: string) => void
}) {
  const [name, setName] = useState(rsvp.guest_name)
  const [type, setType] = useState<PersonType>(rsvp.guest_type)
  const [age, setAge] = useState<number | null>(rsvp.guest_age)
  const [attending, setAttending] = useState(rsvp.attending)
  const [companions, setCompanions] = useState<Person[]>(rsvp.companions)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // Fecha com Esc e trava a rolagem do fundo
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [onClose])

  function patch(i: number, p: Partial<Person>) {
    setCompanions((l) => l.map((c, j) => (j === i ? { ...c, ...p } : c)))
  }

  async function save(formData: FormData) {
    setSaving(true)
    setError(null)
    const res = await updateRsvp(formData)
    setSaving(false)
    if (res.ok) onSaved(name.trim())
    else setError(res.message)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-garden-bark/40 p-0 backdrop-blur-sm sm:items-center sm:p-4 print:hidden"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        action={save}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-title"
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-[2rem] bg-card shadow-2xl sm:rounded-[2rem]"
      >
        <input type="hidden" name="id" value={rsvp.id} />
        <input type="hidden" name="guest_type" value={type} />
        <input type="hidden" name="guest_age" value={age ?? ""} />
        <input type="hidden" name="attending" value={attending ? "yes" : "no"} />
        <input type="hidden" name="companions_count" value={attending ? companions.length : 0} />

        <div className="flex items-center justify-between border-b border-garden-blush/60 px-6 py-4">
          <h2 id="edit-title" className="font-display text-2xl text-secondary">
            Editar confirmação
          </h2>
          <button
            type="button"
            aria-label="Fechar"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-garden-blush/30"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="flex flex-col gap-5 overflow-y-auto px-6 py-5">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-secondary">Nome do convidado</span>
            <input
              name="guest_name"
              required
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
          </label>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-secondary">Adulto ou criança?</span>
            <TypeToggle value={type} onChange={setType} />
            {type === "child" && <AgeSelect id="edit_guest_age" value={age} onChange={setAge} />}
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-secondary">Vai comparecer?</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={attending}
                onClick={() => setAttending(true)}
                className={`rounded-2xl border-2 px-4 py-2.5 font-semibold transition-all ${
                  attending
                    ? "border-garden-leaf bg-garden-sage/20 text-garden-leaf"
                    : "border-input bg-background text-muted-foreground"
                }`}
              >
                Sim, vai
              </button>
              <button
                type="button"
                aria-pressed={!attending}
                onClick={() => setAttending(false)}
                className={`rounded-2xl border-2 px-4 py-2.5 font-semibold transition-all ${
                  !attending ? "border-primary bg-primary/10 text-primary" : "border-input bg-background text-muted-foreground"
                }`}
              >
                Não vai
              </button>
            </div>
            {!attending && (
              <p className="text-xs text-muted-foreground">
                Ao salvar como &quot;Não vai&quot;, a pessoa passa para a lista &quot;Não poderão ir&quot; e os acompanhantes são removidos.
              </p>
            )}
          </div>

          {attending && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-secondary">Acompanhantes ({companions.length})</span>
                <button
                  type="button"
                  disabled={companions.length >= MAX_COMPANIONS}
                  onClick={() => setCompanions((l) => [...l, { name: "", type: "adult", age: null }])}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-garden-blush px-3 py-1 text-sm font-semibold text-secondary hover:bg-garden-blush/30 disabled:opacity-50"
                >
                  <UserPlus className="size-4" />
                  Adicionar
                </button>
              </div>
              {companions.map((c, i) => (
                <div key={i} className="flex flex-col gap-2 rounded-2xl border-2 border-dashed border-garden-blush bg-garden-blush/10 p-3">
                  <input type="hidden" name={`companion_type_${i}`} value={c.type} />
                  <input type="hidden" name={`companion_age_${i}`} value={c.age ?? ""} />
                  <div className="flex items-center gap-2">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-garden-blush/45 text-sm font-semibold text-secondary">
                      {i + 1}
                    </span>
                    <input
                      name={`companion_name_${i}`}
                      maxLength={120}
                      value={c.name}
                      onChange={(e) => patch(i, { name: e.target.value })}
                      placeholder={`Nome do acompanhante ${i + 1}`}
                      className={inputClass}
                    />
                    <button
                      type="button"
                      aria-label={`Remover acompanhante ${i + 1}`}
                      onClick={() => setCompanions((l) => l.filter((_, j) => j !== i))}
                      className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <div className="flex flex-col gap-2 pl-9">
                    <TypeToggle size="sm" value={c.type} onChange={(t) => patch(i, { type: t })} />
                    {c.type === "child" && (
                      <AgeSelect id={`edit_companion_age_${i}`} value={c.age} onChange={(a) => patch(i, { age: a })} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-2 text-sm font-medium text-destructive">
              {error}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-garden-blush/60 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border-2 border-garden-blush px-5 py-2 font-semibold text-secondary hover:bg-garden-blush/30"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2 font-semibold text-primary-foreground shadow-[0_4px_0_0_var(--garden-deeprose)] hover:brightness-105 disabled:opacity-60"
          >
            {saving && <Loader2 className="size-4 animate-spin" />}
            Salvar
          </button>
        </div>
      </form>
    </div>
  )
}
