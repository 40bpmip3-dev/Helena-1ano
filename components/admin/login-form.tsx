"use client"

import { useActionState } from "react"
import { useFormStatus } from "react-dom"
import { Loader2, Lock } from "lucide-react"
import { login, type LoginState } from "@/app/convidados/actions"
import { Butterfly } from "@/components/decorations"

function EnterButton() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 font-display text-xl text-primary-foreground shadow-[0_5px_0_0_var(--garden-deeprose)] transition-all hover:brightness-105 active:translate-y-1 active:shadow-[0_2px_0_0_var(--garden-deeprose)] disabled:opacity-60"
    >
      {pending && <Loader2 className="size-5 animate-spin" />}
      Entrar
    </button>
  )
}

export function LoginForm() {
  const [state, action] = useActionState<LoginState, FormData>(login, {})
  return (
    <form
      action={action}
      className="relative flex w-full max-w-sm flex-col items-center gap-4 rounded-[2rem] border-2 border-garden-blush bg-card px-7 py-8 text-center shadow-[0_20px_50px_-20px_rgba(181,71,124,0.4)]"
    >
      <Butterfly className="flutter absolute -right-4 -top-6 w-14" style={{ ["--tilt" as string]: "14deg" }} />
      <span className="flex size-14 items-center justify-center rounded-full bg-garden-blush/45 text-garden-deeprose">
        <Lock className="size-6" />
      </span>
      <div>
        <h1 className="font-display text-3xl text-secondary">Painel de convidados</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Digite a senha para ver as confirmações da festa da Helena.
        </p>
      </div>
      <label className="flex w-full flex-col gap-2 text-left">
        <span className="text-sm font-semibold text-secondary">Senha</span>
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="Sua senha secreta"
          className="rounded-2xl border-2 border-input bg-background px-4 py-3 text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary"
        />
      </label>
      {state.error && (
        <p role="alert" className="w-full rounded-xl bg-destructive/10 px-4 py-2 text-sm font-medium text-destructive">
          {state.error}
        </p>
      )}
      <EnterButton />
    </form>
  )
}
