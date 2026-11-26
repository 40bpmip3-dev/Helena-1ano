"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Flower } from "lucide-react"
import { Butterfly, ButterflyBurst } from "@/components/decorations"
import { playInviteMusic } from "@/components/music-player"

/**
 * Tela de abertura (como o início do vídeo): "Convite especial", a placa do
 * Jardim da Helena e um botão para abrir. Ao tocar, ela some e revela o site.
 */
export function OpeningScreen() {
  const [state, setState] = useState<"closed" | "opening" | "burst" | "gone">("closed")

  // Trava a rolagem da página enquanto a abertura está na tela.
  useEffect(() => {
    if (state === "gone" || state === "burst") {
      document.body.style.overflow = ""
      return
    }
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = ""
    }
  }, [state])

  if (state === "gone") return null

  function open() {
    playInviteMusic() // precisa ser chamado direto no toque, senão o celular bloqueia o som
    setState("opening")
    window.setTimeout(() => setState("burst"), 900)
    window.setTimeout(() => setState("gone"), 2200)
  }

  return (
    <>
    <ButterflyBurst active={state === "opening" || state === "burst"} />
    {state !== "burst" && (
    <div
      id="abertura"
      role="dialog"
      aria-modal="true"
      aria-label="Convite especial"
      className={`paper-wash fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden px-6 text-center transition-all duration-[900ms] ease-out ${
        state === "opening" ? "pointer-events-none scale-105 opacity-0" : "opacity-100"
      }`}
    >
      <Image
        src="/images/jardim/garland.webp"
        alt=""
        width={1152}
        height={620}
        priority
        className="pointer-events-none absolute inset-x-0 top-0 mx-auto w-full mix-blend-multiply sm:max-w-lg sm:[mask-image:linear-gradient(to_right,transparent,black_20%,black_80%,transparent)]"
      />

      <Butterfly className="flutter absolute left-[12%] top-[38%] w-14" style={{ ["--tilt" as string]: "-14deg" }} />
      <Butterfly
        className="flutter absolute right-[10%] top-[60%] w-10 [animation-delay:1.3s]"
        wing="var(--garden-lilac)"
        edge="var(--accent)"
        style={{ ["--tilt" as string]: "12deg" }}
      />

      <div className="relative z-10 mt-10 flex max-w-sm flex-col items-center">
        <p className="font-display text-4xl text-garden-bark sm:text-5xl">Convite especial</p>
        <Image
          src="/images/jardim/plaque.webp"
          alt="Jardim da Helena"
          width={920}
          height={620}
          priority
          className="mt-2 h-auto w-80 sm:w-96"
        />
        <button
          id="abrir-convite"
          type="button"
          onClick={open}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3.5 font-display text-xl text-primary-foreground shadow-[0_6px_0_0_var(--garden-deeprose)] transition-all hover:brightness-105 active:translate-y-1 active:shadow-[0_2px_0_0_var(--garden-deeprose)]"
        >
          <Flower className="size-5 fill-garden-blush" />
          Abrir convite
        </button>
        <p className="mt-4 text-sm text-muted-foreground">Toque para entrar no jardim</p>
      </div>

      <Image
        src="/images/jardim/house-bunny.webp"
        alt=""
        width={1152}
        height={688}
        className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto w-full mix-blend-multiply sm:max-w-md sm:[mask-image:linear-gradient(to_right,transparent,black_20%,black_80%,transparent)]"
      />
    </div>
    )}
    </>
  )
}
