"use client"

import { useActionState, useEffect, useState } from "react"
import { useFormStatus } from "react-dom"
import { submitRsvp, type RsvpState } from "@/app/actions"
import { Flower, Minus, Plus, Loader2, Check } from "lucide-react"
import { AgeSelect, TypeToggle } from "@/components/person-inputs"
import { MAX_COMPANIONS, type Person, type PersonType } from "@/lib/rsvp"

const initialState: RsvpState = { status: "idle" }

function SubmitButton({ attending }: { attending: "yes" | "no" | null }) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending || attending === null}
      className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 font-display text-xl text-primary-foreground shadow-[0_6px_0_0_var(--garden-deeprose)] transition-all hover:brightness-105 active:translate-y-1 active:shadow-[0_2px_0_0_var(--garden-deeprose)] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-[0_6px_0_0_var(--garden-deeprose)]"
    >
      {pending ? (
        <>
          <Loader2 className="size-5 animate-spin" />
          Enviando...
        </>
      ) : (
        <>
          <Flower className="size-5" />
          Enviar confirmação
        </>
      )}
    </button>
  )
}

export function RsvpForm() {
  const [state, formAction] = useActionState(submitRsvp, initialState)
  const [name, setName] = useState("")
  const [guestType, setGuestType] = useState<PersonType>("adult")
  const [guestAge, setGuestAge] = useState<number | null>(null)
  const [attending, setAttending] = useState<"yes" | "no" | null>(null)
  const [companions, setCompanions] = useState<Person[]>([])

  useEffect(() => {
    if (state.status === "success") {
      setName("")
      setGuestType("adult")
      setGuestAge(null)
      setAttending(null)
      setCompanions([])
    }
  }, [state.status])

  function updateCompanion(i: number, patch: Partial<Person>) {
    setCompanions((list) => list.map((c, j) => (j === i ? { ...c, ...patch } : c)))
  }

  if (state.status === "success") {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl border-4 border-dashed border-garden-blush bg-card px-6 py-10 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-garden-sage/25">
          <Check className="size-9 text-garden-leaf" strokeWidth={3} />
        </span>
        <h3 className="font-display text-2xl text-secondary text-balance">{state.message}</h3>
        <p className="text-sm text-muted-foreground">
          {"A Helena agradece de coração "}
          <Flower className="inline size-4 fill-garden-blush text-garden-rose" />
        </p>
      </div>
    )
  }

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {/* Nome */}
      <div className="flex flex-col gap-2">
        <label htmlFor="guest_name" className="text-sm font-semibold text-secondary">
          Seu nome
        </label>
        <input
          id="guest_name"
          name="guest_name"
          type="text"
          required
          maxLength={120}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Digite seu nome completo"
          className="rounded-2xl border-2 border-input bg-background px-4 py-3 text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary"
        />
      </div>

      {/* Adulto ou criança */}
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-secondary">Você é</span>
        <input type="hidden" name="guest_type" value={guestType} />
        <input type="hidden" name="guest_age" value={guestAge ?? ""} />
        <TypeToggle value={guestType} onChange={setGuestType} />
        {guestType === "child" && <AgeSelect id="guest_age_select" value={guestAge} onChange={setGuestAge} />}
      </div>

      {/* Vai ou não vai */}
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-secondary">Você vai comparecer?</span>
        <input type="hidden" name="attending" value={attending ?? ""} />
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            aria-pressed={attending === "yes"}
            onClick={() => setAttending("yes")}
            className={`rounded-2xl border-2 px-4 py-3 font-semibold transition-all ${
              attending === "yes"
                ? "border-garden-leaf bg-garden-sage/20 text-garden-leaf"
                : "border-input bg-background text-muted-foreground hover:border-garden-sage"
            }`}
          >
            Sim, eu vou!
          </button>
          <button
            type="button"
            aria-pressed={attending === "no"}
            onClick={() => setAttending("no")}
            className={`rounded-2xl border-2 px-4 py-3 font-semibold transition-all ${
              attending === "no"
                ? "border-primary bg-primary/10 text-primary"
                : "border-input bg-background text-muted-foreground hover:border-primary/50"
            }`}
          >
            Não poderei
          </button>
        </div>
      </div>

      {/* Acompanhantes */}
      {attending === "yes" && (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-secondary">Número de acompanhantes</span>
          <input type="hidden" name="companions_count" value={companions.length} />
          <div className="flex items-center justify-between rounded-2xl border-2 border-input bg-background px-3 py-2">
            <button
              type="button"
              aria-label="Diminuir acompanhantes"
              onClick={() => setCompanions((l) => l.slice(0, -1))}
              className="flex size-10 items-center justify-center rounded-full bg-garden-blush/45 text-secondary transition-colors hover:bg-garden-blush/70"
            >
              <Minus className="size-5" strokeWidth={3} />
            </button>
            <span className="text-2xl font-semibold text-secondary tabular-nums">{companions.length}</span>
            <button
              type="button"
              aria-label="Aumentar acompanhantes"
              onClick={() =>
                setCompanions((l) => (l.length >= MAX_COMPANIONS ? l : [...l, { name: "", type: "adult", age: null }]))
              }
              className="flex size-10 items-center justify-center rounded-full bg-garden-blush/45 text-secondary transition-colors hover:bg-garden-blush/70"
            >
              <Plus className="size-5" strokeWidth={3} />
            </button>
          </div>
          <p className="text-xs text-muted-foreground">Quantas pessoas virão com você além de você mesmo.</p>
        </div>
      )}

      {/* Dados dos acompanhantes */}
      {attending === "yes" && companions.length > 0 && (
        <div className="flex flex-col gap-4 rounded-2xl border-2 border-dashed border-garden-blush bg-garden-blush/10 px-4 py-4">
          <span className="text-sm font-semibold text-secondary">
            {companions.length === 1 ? "Acompanhante" : "Acompanhantes"}
          </span>
          {companions.map((c, i) => (
            <div key={i} className="flex flex-col gap-2">
              <input type="hidden" name={`companion_type_${i}`} value={c.type} />
              <input type="hidden" name={`companion_age_${i}`} value={c.age ?? ""} />
              <div className="flex items-center gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-garden-blush/45 text-sm font-semibold text-secondary tabular-nums">
                  {i + 1}
                </span>
                <input
                  name={`companion_name_${i}`}
                  type="text"
                  required
                  maxLength={120}
                  value={c.name}
                  onChange={(e) => updateCompanion(i, { name: e.target.value })}
                  placeholder={`Nome do acompanhante ${i + 1}`}
                  className="w-full rounded-2xl border-2 border-input bg-background px-4 py-2.5 text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary"
                />
              </div>
              <div className="flex flex-col gap-2 pl-11">
                <TypeToggle size="sm" value={c.type} onChange={(type) => updateCompanion(i, { type })} />
                {c.type === "child" && (
                  <AgeSelect id={`companion_age_select_${i}`} value={c.age} onChange={(age) => updateCompanion(i, { age })} />
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {state.status === "error" && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-2 text-sm font-medium text-destructive">
          {state.message}
        </p>
      )}

      <SubmitButton attending={attending} />
    </form>
  )
}
