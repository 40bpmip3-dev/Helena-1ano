import type { Metadata } from "next"
import { adminConfigured, isAdmin } from "@/lib/admin-auth"
import { listRsvps } from "@/lib/db"
import type { Rsvp } from "@/lib/rsvp"
import { LoginForm } from "@/components/admin/login-form"
import { GuestPanel } from "@/components/admin/guest-panel"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Painel de convidados | Jardim da Helena",
  robots: { index: false, follow: false },
}

export default async function ConvidadosPage() {
  if (!adminConfigured()) {
    return (
      <AdminShell>
        <p className="max-w-sm rounded-3xl border-2 border-garden-blush bg-card p-6 text-center text-muted-foreground">
          O painel ainda não foi configurado. Defina a variável <code>ADMIN_PASSWORD</code> na Vercel.
        </p>
      </AdminShell>
    )
  }

  if (!(await isAdmin())) {
    return (
      <AdminShell>
        <LoginForm />
      </AdminShell>
    )
  }

  let rsvps: Rsvp[] = []
  let loadError: string | null = null
  try {
    rsvps = await listRsvps()
  } catch (e) {
    console.error("Erro ao carregar confirmações:", e)
    loadError = "Não foi possível carregar as confirmações. Confira se o banco Neon está conectado ao projeto na Vercel."
  }

  return <GuestPanel rsvps={rsvps} loadError={loadError} />
}

function AdminShell({ children }: { children: React.ReactNode }) {
  return <main className="paper-wash flex min-h-screen items-center justify-center px-4 py-10">{children}</main>
}
