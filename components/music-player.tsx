"use client"

import { useEffect, useRef, useState } from "react"
import { Music, VolumeX } from "lucide-react"

export const MUSIC_ELEMENT_ID = "musica-convite"

/**
 * Toca a música quando a pessoa clica em "Abrir convite". Navegadores de celular
 * só deixam tocar som depois de um toque, por isso a abertura é o lugar perfeito.
 */
export function playInviteMusic() {
  const audio = document.getElementById(MUSIC_ELEMENT_ID) as HTMLAudioElement | null
  if (!audio) return
  audio.volume = 0.7
  audio.play().catch(() => {
    /* bloqueado pelo navegador: o botão de música continua disponível */
  })
}

/** Áudio da página + botão flutuante para pausar/tocar a música. */
export function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const resumeOnReturn = useRef(false)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    audio.addEventListener("play", onPlay)
    audio.addEventListener("pause", onPause)

    // Pausa quando a pessoa sai do app/aba e volta a tocar quando ela retorna.
    const onVisibility = () => {
      if (document.hidden) {
        resumeOnReturn.current = !audio.paused
        audio.pause()
      } else if (resumeOnReturn.current) {
        audio.play().catch(() => {})
      }
    }
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      audio.removeEventListener("play", onPlay)
      audio.removeEventListener("pause", onPause)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [])

  function toggle() {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      audio.volume = 0.7
      audio.play().catch(() => {})
    } else {
      audio.pause()
    }
  }

  return (
    <>
      <audio ref={audioRef} id={MUSIC_ELEMENT_ID} src="/audio/musica-reino-encantado.mp3" loop preload="auto" />
      <button
        type="button"
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? "Pausar música" : "Tocar música"}
        className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full border-2 border-garden-blush bg-card/95 p-1.5 text-sm sm:py-2 sm:pl-3 sm:pr-4 font-semibold text-secondary shadow-[0_8px_24px_-8px_rgba(181,71,124,0.5)] backdrop-blur transition-transform hover:scale-105 active:scale-95"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
          {playing ? <Music className="size-4" /> : <VolumeX className="size-4" />}
        </span>
        {playing ? (
          <>
            <span className="hidden sm:inline">Música tocando</span>
            <span aria-hidden="true" className="flex h-4 items-end gap-[3px]">
              <span className="music-bar w-[3px] rounded-full bg-garden-rose" />
              <span className="music-bar w-[3px] rounded-full bg-garden-rose [animation-delay:0.2s]" />
              <span className="music-bar w-[3px] rounded-full bg-garden-rose [animation-delay:0.4s]" />
            </span>
          </>
        ) : (
          <span className="hidden sm:inline">Tocar música</span>
        )}
      </button>
    </>
  )
}
