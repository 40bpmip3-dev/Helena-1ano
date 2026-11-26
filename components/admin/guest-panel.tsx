"use client"

import { useState, useTransition } from "react"
import {
  Baby,
  CircleX,
  CalendarCheck,
  CircleCheck,
  FileDown,
  KeyRound,
  LogOut,
  Pencil,
  Trash2,
  User,
  Users,
} from "lucide-react"
import { deleteRsvp, logout } from "@/app/convidados/actions"
import { computeStats, describePerson, formatConfirmedAt, SMALL_CHILD_AGE, type Rsvp } from "@/lib/rsvp"
import { EditDialog } from "@/components/admin/edit-dialog"
import { PasswordDialog } from "@/components/admin/password-dialog"
import { FloatingDecorations } from "@/components/decorations"

function StatCard({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-3xl border-2 border-garden-blush/70 bg-card px-4 py-3.5 shadow-sm">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-garden-blush/45 text-garden-deeprose">
        {icon}
      </span>
      <div className="flex flex-col">
        <span className="font-display text-3xl leading-none text-secondary tabular-nums">{value}</span>
        <span className="mt-1 text-xs text-muted-foreground">{label}</span>
      </div>
    </div>
  )
}

function PersonIcon({ type, className }: { type: "adult" | "child"; className?: string }) {
  return type === "child" ? <Baby className={className} /> : <User className={className} />
}

export function GuestPanel({ rsvps, loadError }: { rsvps: Rsvp[]; loadError: string | null }) {
  const [editing, setEditing] = useState<Rsvp | null>(null)
  const [changingPassword, setChangingPassword] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const confirmed = rsvps.filter((r) => r.attending)
  const declined = rsvps.filter((r) => !r.attending)
  const stats = computeStats(rsvps)

  function remove(r: Rsvp) {
    if (!window.confirm(`Excluir a confirmação de ${r.guest_name}? Isso não pode ser desfeito.`)) return
    startTransition(async () => {
      const res = await deleteRsvp(r.id)
      setMessage(res.ok ? `Confirmação de ${r.guest_name} excluída.` : res.message)
    })
  }

  return (
    <main className="paper-wash relative min-h-screen print:bg-white">
      <div className="print:hidden">
        <FloatingDecorations />
      </div>

      {/* ---------- Tela ---------- */}
      <div className="relative mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 md:py-12 print:hidden">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl text-secondary">Confirmações</h1>
            <p className="font-script text-2xl text-garden-rose">Jardim da Helena · 1 ano</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-[0_4px_0_0_var(--garden-deeprose)] transition-all hover:brightness-105 active:translate-y-0.5 active:shadow-[0_2px_0_0_var(--garden-deeprose)]"
            >
              <FileDown className="size-4" />
              Exportar PDF
            </button>
            <button
              type="button"
              onClick={() => setChangingPassword(true)}
              className="inline-flex items-center gap-2 rounded-full border-2 border-garden-blush bg-card px-4 py-2 text-sm font-semibold text-secondary transition-colors hover:bg-garden-blush/30"
            >
              <KeyRound className="size-4" />
              Alterar senha
            </button>
            <form action={logout}>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full border-2 border-garden-blush bg-card px-4 py-2 text-sm font-semibold text-secondary transition-colors hover:bg-garden-blush/30"
              >
                <LogOut className="size-4" />
                Sair
              </button>
            </form>
          </div>
        </header>

        {loadError && (
          <p role="alert" className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
            {loadError}
          </p>
        )}
        {message && (
          <p role="status" className="rounded-2xl bg-garden-sage/20 px-4 py-3 text-sm font-medium text-garden-leaf">
            {message}
          </p>
        )}

        <section className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <StatCard icon={<Users className="size-5" />} value={stats.totalPeople} label="Total de pessoas" />
          <StatCard icon={<User className="size-5" />} value={stats.adults} label="Adultos" />
          <StatCard icon={<Baby className="size-5" />} value={stats.olderChildren} label={`Crianças acima de ${SMALL_CHILD_AGE} anos`} />
          <StatCard icon={<Baby className="size-5" />} value={stats.smallChildren} label={`Crianças até ${SMALL_CHILD_AGE} anos`} />
          <StatCard icon={<CircleCheck className="size-5" />} value={stats.families} label="Famílias confirmadas" />
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="font-display text-2xl text-secondary">Confirmaram presença ({confirmed.length})</h2>

          {confirmed.length === 0 && !loadError && (
            <p className="rounded-3xl border-2 border-dashed border-garden-blush bg-card px-6 py-10 text-center text-muted-foreground">
              Ainda não há confirmações. Assim que alguém confirmar pelo convite, aparece aqui.
            </p>
          )}

          {confirmed.map((r) => (
            <article
              key={r.id}
              className={`rounded-3xl border-2 border-garden-blush/70 bg-card p-5 shadow-sm transition-opacity ${pending ? "opacity-70" : ""}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-garden-blush/45 text-garden-deeprose">
                    <PersonIcon type={r.guest_type} className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl leading-tight text-secondary">{r.guest_name}</h3>
                    <p className="text-xs text-muted-foreground">{describePerson({ type: r.guest_type, age: r.guest_age })}</p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-garden-blush/35 px-3 py-1 text-xs font-semibold text-garden-deeprose">
                  <Users className="size-3.5" />
                  {r.companions.length === 0
                    ? "Sem acompanhantes"
                    : r.companions.length === 1
                      ? "1 acompanhante"
                      : `${r.companions.length} acompanhantes`}
                </span>
              </div>

              {r.companions.length > 0 && (
                <ul className="mt-4 flex flex-col gap-2 border-t border-garden-blush/60 pt-4">
                  {r.companions.map((c, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <span className="flex size-7 items-center justify-center rounded-full bg-garden-blush/30 text-garden-deeprose">
                        <PersonIcon type={c.type} className="size-3.5" />
                      </span>
                      <span className="text-foreground">{c.name || `Acompanhante ${i + 1}`}</span>
                      <span className="text-xs text-muted-foreground">· {describePerson(c)}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CalendarCheck className="size-3.5" />
                  Confirmado em {formatConfirmedAt(r.created_at)}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(r)}
                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-garden-blush px-3.5 py-1.5 text-sm font-semibold text-secondary transition-colors hover:bg-garden-blush/30"
                  >
                    <Pencil className="size-3.5" />
                    Editar
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => remove(r)}
                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-garden-blush px-3.5 py-1.5 text-sm font-semibold text-secondary transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive disabled:opacity-60"
                  >
                    <Trash2 className="size-3.5" />
                    Excluir
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="font-display text-2xl text-secondary">Não poderão ir ({declined.length})</h2>
          {declined.length === 0 ? (
            <p className="rounded-3xl border-2 border-dashed border-garden-blush bg-card px-6 py-6 text-center text-sm text-muted-foreground">
              Ninguém respondeu &quot;Não poderei&quot; até agora.
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-garden-blush/60 overflow-hidden rounded-3xl border-2 border-garden-blush/70 bg-card shadow-sm">
              {declined.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <CircleX className="size-4" />
                    </span>
                    <div>
                      <p className="font-display text-lg leading-tight text-secondary">{r.guest_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {describePerson({ type: r.guest_type, age: r.guest_age })} · respondeu em{" "}
                        {formatConfirmedAt(r.created_at)}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing(r)}
                      className="inline-flex items-center gap-1.5 rounded-full border-2 border-garden-blush px-3 py-1 text-sm font-semibold text-secondary transition-colors hover:bg-garden-blush/30"
                    >
                      <Pencil className="size-3.5" />
                      Editar
                    </button>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => remove(r)}
                      className="inline-flex items-center gap-1.5 rounded-full border-2 border-garden-blush px-3 py-1 text-sm font-semibold text-secondary transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive disabled:opacity-60"
                    >
                      <Trash2 className="size-3.5" />
                      Excluir
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {changingPassword && <PasswordDialog onClose={() => setChangingPassword(false)} />}

      {editing && (
        <EditDialog
          rsvp={editing}
          onClose={() => setEditing(null)}
          onSaved={(name) => {
            setEditing(null)
            setMessage(`Confirmação de ${name} atualizada.`)
          }}
        />
      )}

      {/* ---------- Versão para PDF / impressão ---------- */}
      <PrintList rsvps={confirmed} declined={declined} stats={stats} />
    </main>
  )
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many)

function PrintList({
  rsvps,
  declined,
  stats,
}: {
  rsvps: Rsvp[]
  declined: Rsvp[]
  stats: ReturnType<typeof computeStats>
}) {
  const today = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short" }).format(
    new Date(),
  )
  return (
    <div className="hidden text-[11pt] text-black print:block">
      <h1 className="font-display text-2xl">Lista de convidados — Jardim da Helena · 1 ano</h1>
      <p className="mt-1 text-sm">
        Domingo, 20 de dezembro, às 19h · Buffet Só Folia · lista gerada em {today}
      </p>
      <p className="mt-3 text-sm">
        <strong>{stats.totalPeople}</strong> {plural(stats.totalPeople, "pessoa", "pessoas")} ·{" "}
        <strong>{stats.adults}</strong> {plural(stats.adults, "adulto", "adultos")} ·{" "}
        <strong>{stats.olderChildren}</strong> {plural(stats.olderChildren, "criança", "crianças")} acima de {SMALL_CHILD_AGE} anos ·{" "}
        <strong>{stats.smallChildren}</strong> {plural(stats.smallChildren, "criança", "crianças")} até {SMALL_CHILD_AGE} anos ·{" "}
        <strong>{stats.families}</strong> {plural(stats.families, "família", "famílias")}
      </p>
      <table className="mt-4 w-full border-collapse text-sm">
        <thead>
          <tr className="border-b-2 border-black text-left">
            <th className="py-1.5 pr-2">#</th>
            <th className="py-1.5 pr-2">Convidado</th>
            <th className="py-1.5 pr-2">Acompanhantes</th>
            <th className="py-1.5 text-right">Pessoas</th>
          </tr>
        </thead>
        <tbody>
          {rsvps.map((r, i) => (
            <tr key={r.id} className="break-inside-avoid border-b border-gray-300 align-top">
              <td className="py-1.5 pr-2 tabular-nums">{i + 1}</td>
              <td className="py-1.5 pr-2">
                <strong>{r.guest_name}</strong>
                <br />
                <span className="text-xs">{describePerson({ type: r.guest_type, age: r.guest_age })}</span>
              </td>
              <td className="py-1.5 pr-2">
                {r.companions.length === 0
                  ? "—"
                  : r.companions.map((c, j) => (
                      <div key={j}>
                        {c.name || `Acompanhante ${j + 1}`} <span className="text-xs">({describePerson(c)})</span>
                      </div>
                    ))}
              </td>
              <td className="py-1.5 text-right tabular-nums">{1 + r.companions.length}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {declined.length > 0 && (
        <>
          <h2 className="mt-6 font-display text-lg">Não poderão ir ({declined.length})</h2>
          <p className="mt-1 text-sm">{declined.map((r) => r.guest_name).join(" · ")}</p>
        </>
      )}
    </div>
  )
}
