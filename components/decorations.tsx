import { Flower, Sparkles } from "lucide-react"

/** Borboleta em estilo aquarela (SVG puro, sem imagem). */
export function Butterfly({
  className = "",
  wing = "var(--garden-blush)",
  edge = "var(--garden-rose)",
  style,
}: {
  className?: string
  wing?: string
  edge?: string
  style?: React.CSSProperties
}) {
  return (
    <svg viewBox="0 0 64 52" className={className} style={style} aria-hidden="true">
      <g className="wing" stroke={edge} strokeWidth="1.4" strokeLinejoin="round">
        <path d="M31 24 C 22 4, 4 0, 3 12 C 2 22, 16 26, 31 25 Z" fill={wing} fillOpacity="0.85" />
        <path d="M31 27 C 18 28, 8 36, 13 44 C 18 51, 28 42, 31 28 Z" fill={wing} fillOpacity="0.7" />
      </g>
      <g className="wing" stroke={edge} strokeWidth="1.4" strokeLinejoin="round">
        <path d="M33 24 C 42 4, 60 0, 61 12 C 62 22, 48 26, 33 25 Z" fill={wing} fillOpacity="0.85" />
        <path d="M33 27 C 46 28, 56 36, 51 44 C 46 51, 36 42, 33 28 Z" fill={wing} fillOpacity="0.7" />
      </g>
      <ellipse cx="32" cy="27" rx="1.8" ry="10" fill="var(--garden-bark)" />
      <path
        d="M31 18 C 29 12, 26 9, 23 8 M33 18 C 35 12, 38 9, 41 8"
        stroke="var(--garden-bark)"
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** Borboletas e florzinhas espalhadas pela página. */
export function FloatingDecorations() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <Butterfly className="flutter absolute left-[4%] top-[10%] w-10" style={{ ["--tilt" as string]: "-12deg" }} />
      <Butterfly
        className="flutter absolute right-[7%] top-[34%] w-8 [animation-delay:1.2s]"
        wing="var(--garden-lilac)"
        edge="var(--accent)"
        style={{ ["--tilt" as string]: "14deg" }}
      />
      <Butterfly
        className="flutter absolute left-[10%] top-[58%] w-7 [animation-delay:2.4s]"
        wing="var(--garden-butter)"
        edge="#d8b46a"
        style={{ ["--tilt" as string]: "8deg" }}
      />
      <Butterfly
        className="flutter absolute right-[12%] top-[80%] w-9 [animation-delay:0.6s]"
        style={{ ["--tilt" as string]: "-6deg" }}
      />
      <Flower className="absolute left-[44%] top-[3%] size-5 fill-garden-blush text-garden-rose/60" strokeWidth={1.5} />
      <Flower className="absolute right-[4%] top-[62%] size-4 fill-garden-lilac/50 text-accent/70" strokeWidth={1.5} />
      <Sparkles className="absolute left-[6%] top-[40%] size-4 text-garden-rose/50" strokeWidth={1.5} />
    </div>
  )
}

const FLYERS = [
  { path: "fly-a", dur: "26s", delay: "-4s", flap: "0.28s", size: "w-11", wing: "var(--garden-blush)", edge: "var(--garden-rose)" },
  { path: "fly-b", dur: "31s", delay: "-17s", flap: "0.34s", size: "w-9", wing: "var(--garden-lilac)", edge: "var(--accent)" },
  { path: "fly-c", dur: "22s", delay: "-9s", flap: "0.3s", size: "w-8", wing: "var(--garden-butter)", edge: "#d8b46a" },
  { path: "fly-d", dur: "28s", delay: "-20s", flap: "0.26s", size: "w-10", wing: "var(--garden-blush)", edge: "var(--garden-deeprose)" },
]

/** Borboletas que atravessam a tela devagar (não bloqueiam toques nem cliques). */
export function FlyingButterflies() {
  return (
    <div aria-hidden="true" className="fly-layer pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {FLYERS.map((f) => (
        <div
          key={f.path}
          className="fly"
          style={{ animationName: f.path, animationDuration: f.dur, animationDelay: f.delay }}
        >
          <Butterfly className={f.size} wing={f.wing} edge={f.edge} style={{ ["--flap" as string]: f.flap }} />
        </div>
      ))}
    </div>
  )
}

const BURST_COLORS = [
  ["var(--garden-blush)", "var(--garden-rose)"],
  ["var(--garden-lilac)", "var(--accent)"],
  ["var(--garden-butter)", "#d8b46a"],
  ["#fbd9e6", "var(--garden-deeprose)"],
]

/** Revoada: borboletas saindo do centro em todas as direções. */
export function ButterflyBurst({ active }: { active: boolean }) {
  const count = 16
  return (
    <div
      aria-hidden="true"
      data-active={active ? "" : undefined}
      className="burst-layer pointer-events-none fixed inset-0 z-[60] overflow-hidden"
    >
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2 + (i % 2 ? 0.25 : 0)
        const dist = 28 + (i % 4) * 8
        const [wing, edge] = BURST_COLORS[i % BURST_COLORS.length]
        return (
          <div
            key={i}
            className="burst-butterfly"
            style={
              {
                "--dx": `${Math.cos(angle) * dist}vmax`,
                "--dy": `${Math.sin(angle) * dist}vmax`,
                "--r": `${(angle * 180) / Math.PI + 90}deg`,
                "--s": `${1 + (i % 3) * 0.3}`,
                "--d": `${1.5 + (i % 5) * 0.12}s`,
                animationDelay: `${(i % 4) * 0.06}s`,
              } as React.CSSProperties
            }
          >
            <Butterfly className="w-12" wing={wing} edge={edge} style={{ ["--flap" as string]: "0.18s" }} />
          </div>
        )
      })}
    </div>
  )
}
