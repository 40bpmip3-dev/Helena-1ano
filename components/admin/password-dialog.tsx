"use client"

import { useActionState, useEffect, useState } from "react"
import { useFormStatus } from "react-dom"
import { Check, Eye, EyeOff, KeyRound, Loader2, X } from "lucide-react"
import { changePassword, type PasswordState } from "@/app/convidados/actions"

const MIN = 6

function SaveButton() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2 font-semibold text-primary-foreground shadow-[0_4px_0_0_var(--garden-deeprose)] hover:brightness-105 disabled:opacity-60"
    >
      {pending && <Loader2 className="size-4 animate-spin" />}
      Salvar nova senha
    </button>
  )
}

function PasswordField({
  name,
  label,
  autoComplete,
  show,
  hint,
}: {
  name: string
  label: string
  autoComplete: string
  show: boolean
  hint?: string
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold text-secondary">{label}</span>
      <input
        name={name}
        type={show ? "text" : "password"}
        required
        autoComplete={autoComplete}
        className="w-full rounded-2xl border-2 border-input bg-background px-4 py-2.5 text-foreground outline-none transition-colors focus:border-primary"
      />
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </label>
  )
}

export function PasswordDialog({ onClose }: { onClose: () => void }) {
  const [state, action] = useActionState<PasswordState, FormData>(changePassword, { status: "idle" })
  const [show, setShow] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-garden-bark/40 backdrop-blur-sm sm:items-center sm:p-4 print:hidden"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pwd-title"
        className="w-full max-w-md overflow-hidden rounded-t-[2rem] bg-card shadow-2xl sm:rounded-[2rem]"
      >
        <div className="flex items-center justify-between border-b border-garden-blush/60 px-6 py-4">
          <h2 id="pwd-title" className="inline-flex items-center gap-2 font-display text-2xl text-secondary">
            <KeyRound className="size-5 text-garden-deeprose" />
            Alterar senha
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

        {state.status === "success" ? (
          <div className="flex flex-col items-center gap-4 px-6 py-8 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-garden-sage/25">
              <Check className="size-8 text-garden-leaf" strokeWidth={3} />
            </span>
            <p className="font-display text-xl text-secondary text-balance">{state.message}</p>
            <p className="text-sm text-muted-foreground">
              Quem estava conectado em outro aparelho vai precisar entrar de novo.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-primary px-6 py-2 font-semibold text-primary-foreground"
            >
              Fechar
            </button>
          </div>
        ) : (
          <form action={action} className="flex flex-col gap-4 px-6 py-5">
            <PasswordField name="current_password" label="Senha atual" autoComplete="current-password" show={show} />
            <PasswordField
              name="new_password"
              label="Nova senha"
              autoComplete="new-password"
              show={show}
              hint={`Pelo menos ${MIN} caracteres.`}
            />
            <PasswordField
              name="confirm_password"
              label="Repita a nova senha"
              autoComplete="new-password"
              show={show}
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-muted-foreground hover:text-secondary"
            >
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              {show ? "Ocultar senhas" : "Mostrar senhas"}
            </button>

            {state.status === "error" && (
              <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-2 text-sm font-medium text-destructive">
                {state.message}
              </p>
            )}

            <div className="flex justify-end gap-2 border-t border-garden-blush/60 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border-2 border-garden-blush px-5 py-2 font-semibold text-secondary hover:bg-garden-blush/30"
              >
                Cancelar
              </button>
              <SaveButton />
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
