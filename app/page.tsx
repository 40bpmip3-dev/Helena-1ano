import Image from "next/image"
import { CalendarHeart, Clock, MapPin, Flower, Navigation } from "lucide-react"
import { RsvpForm } from "@/components/rsvp-form"
import { Butterfly, FloatingDecorations, FlyingButterflies } from "@/components/decorations"
import { InvitationCard } from "@/components/invitation-card"
import { OpeningScreen } from "@/components/opening-screen"
import { MusicPlayer } from "@/components/music-player"

const LOCAL_NOME = "Buffet Só Folia"
const FLOWER_MASK: React.CSSProperties = {
  maskImage: "url(/images/jardim/mascara-flor.svg)",
  WebkitMaskImage: "url(/images/jardim/mascara-flor.svg)",
  maskSize: "100% 100%",
  WebkitMaskSize: "100% 100%",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
}

const LOCAL_ENDERECO = "Av. Comendador Pereira Inácio, 1125 - Jardim Vergueiro, Sorocaba - SP"

function InfoPill({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3 shadow-sm">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-garden-blush/45 text-garden-deeprose">
        {icon}
      </span>
      <div className="flex flex-col">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>
        <span className="font-display text-lg leading-tight text-secondary">{value}</span>
      </div>
    </div>
  )
}

export default function Page() {
  return (
    <main className="paper-wash relative min-h-screen overflow-hidden">
      <OpeningScreen />
      <MusicPlayer />
      <FlyingButterflies />
      <FloatingDecorations />

      {/* Rosas no canto superior, como no vídeo */}
      <Image
        src="/images/jardim/roses.webp"
        alt=""
        aria-hidden="true"
        width={492}
        height={400}
        priority
        className="pointer-events-none absolute right-0 top-0 hidden w-56 mix-blend-multiply md:block lg:w-64"
      />

      <div className="relative mx-auto flex max-w-5xl flex-col items-center gap-8 px-4 py-10 md:py-16 lg:flex-row lg:items-start lg:gap-12">
        {/* Arte do convite */}
        <section className="w-full max-w-md shrink-0">
          <InvitationCard />
        </section>

        {/* Detalhes + confirmação */}
        <section className="flex w-full max-w-md flex-col gap-6 lg:pt-4">
          <header className="text-center lg:text-left">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">Convite especial</p>
            <h1 className="mt-1 font-script text-7xl leading-tight text-primary md:text-8xl">Helena</h1>
            <div className="mt-1 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-1.5">
              <Flower className="size-4 fill-garden-blush text-primary-foreground" />
              <span className="font-display text-lg text-primary-foreground">1 ano</span>
            </div>
            <p className="mt-4 text-pretty leading-relaxed text-muted-foreground">
              O primeiro aninho da Helena merece um jardim cheio de gente querida. Vem florir essa festa com a gente!
            </p>
          </header>

          {/* Informações da festa */}
          <div className="grid gap-3">
            <InfoPill icon={<CalendarHeart className="size-5" />} label="Data" value="Domingo, 20 de dezembro" />
            <InfoPill icon={<Clock className="size-5" />} label="Horário" value="19h" />
            <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-garden-blush/45 text-garden-deeprose">
                  <MapPin className="size-5" />
                </span>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Local</span>
                  <span className="font-display text-lg leading-tight text-secondary">{LOCAL_NOME}</span>
                  <span className="text-sm leading-snug text-muted-foreground">{LOCAL_ENDERECO}</span>
                </div>
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${LOCAL_NOME}, ${LOCAL_ENDERECO}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-garden-sage px-4 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                <Navigation className="size-4" />
                Como chegar
              </a>
            </div>
          </div>

          {/* Segunda foto, em moldura de flor */}
          <figure className="relative mt-2 flex w-full flex-col items-center">
            <div className="relative aspect-square w-64 sm:w-72">
              <div
                aria-hidden="true"
                className="absolute -inset-3 bg-garden-blush/60"
                style={FLOWER_MASK}
              />
              <div className="absolute inset-0 bg-card" style={FLOWER_MASK} />
              <Image
                src="/images/jardim/helena-bercinho.webp"
                alt="Helena em pé, de vestido rosa de tule, segurando a caminha de ferro com rosas"
                width={800}
                height={800}
                className="absolute inset-[6px] h-[calc(100%-12px)] w-[calc(100%-12px)] object-cover"
                style={FLOWER_MASK}
              />
              <Image
                src="/images/jardim/roses-cluster.webp"
                alt=""
                aria-hidden="true"
                width={452}
                height={350}
                className="pointer-events-none absolute -bottom-6 -right-10 w-32 rotate-6"
              />
              <Butterfly
                className="flutter absolute -left-6 top-2 w-11"
                wing="var(--garden-lilac)"
                edge="var(--accent)"
                style={{ ["--tilt" as string]: "-10deg" }}
              />
            </div>
            <figcaption className="mt-4 text-center font-script text-4xl text-garden-rose text-balance">Venha comemorar conosco</figcaption>
          </figure>

          {/* Confirmação de presença */}
          <div className="relative rounded-3xl border-2 border-garden-blush/70 bg-card p-6 shadow-lg">
            <Butterfly className="absolute -right-3 -top-5 w-12 rotate-12" />
            <div className="mb-4 flex items-center gap-2">
              <Flower className="size-5 fill-garden-blush text-primary" />
              <h2 className="font-display text-2xl text-secondary">Confirme sua presença</h2>
            </div>
            <RsvpForm />
          </div>

          <p className="pb-4 text-center font-script text-3xl text-garden-rose">
            Esperamos por você no Jardim da Helena!
          </p>
          <a
            href="/convidados"
            className="-mt-4 self-center pb-2 text-xs text-muted-foreground/70 underline-offset-4 hover:underline"
          >
            Área restrita
          </a>
        </section>
      </div>

      {/* Cerquinha florida no rodapé */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative h-28 w-full bg-repeat-x md:h-36"
        style={{ backgroundImage: "url(/images/jardim/fence.webp)", backgroundSize: "auto 100%" }}
      />
    </main>
  )
}
