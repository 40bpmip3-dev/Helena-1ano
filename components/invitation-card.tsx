import Image from "next/image"
import { Butterfly } from "@/components/decorations"

/**
 * Arte do convite, montada com as ilustrações do vídeo "Jardim da Helena"
 * (guirlanda, placa, corujinha e casinha com coelho) e a foto principal da Helena.
 */
export function InvitationCard() {
  return (
    <div className="paper-wash relative overflow-hidden rounded-[2rem] border-4 border-card shadow-[0_20px_50px_-15px_rgba(181,71,124,0.35)]">
      <Image
        src="/images/jardim/garland.webp"
        alt=""
        width={1152}
        height={620}
        priority
        className="h-auto w-full mix-blend-multiply"
      />

      {/* Foto principal em moldura de arco, com rosas, borboletas e a placa pendurada */}
      <div className="relative z-10 mx-auto -mt-[34%] w-[74%]">
        <div className="overflow-hidden rounded-t-full rounded-b-[2.5rem] border-[6px] border-card bg-card shadow-[0_14px_30px_-12px_rgba(181,71,124,0.5)] ring-2 ring-garden-blush/70">
          <Image
            src="/images/jardim/helena-principal.webp"
            alt="Helena com faixa de laço e vestido florido, sentada no jardim"
            width={800}
            height={1000}
            priority
            className="h-auto w-full"
          />
        </div>
        <Butterfly className="flutter absolute -right-6 top-[8%] w-12" style={{ ["--tilt" as string]: "18deg" }} />
        <Butterfly
          className="flutter absolute -left-5 top-[64%] w-9 [animation-delay:1.5s]"
          wing="var(--garden-lilac)"
          edge="var(--accent)"
          style={{ ["--tilt" as string]: "-14deg" }}
        />
        <Image
          src="/images/jardim/plaque.webp"
          alt="Placa floral escrita Jardim da Helena"
          width={920}
          height={620}
          priority
          className="relative mx-auto -mt-[26%] h-auto w-[118%] max-w-none -translate-x-[8%]"
        />
      </div>

      <div className="relative flex flex-col items-center px-6 text-center">
        <p className="font-display text-[1.65rem] leading-tight text-garden-bark text-balance sm:text-3xl">
          A flor mais linda do nosso jardim está completando
        </p>
        <p className="-mt-1 font-script text-7xl leading-none text-garden-rose sm:text-8xl">1 ano</p>
      </div>

      <div className="relative mt-2 flex items-center">
        <div className="z-10 flex w-1/2 flex-col items-center pl-4 text-center">
          <span className="font-script text-5xl leading-none text-garden-rose">Domingo</span>
          <span className="mt-1 font-display text-2xl leading-tight text-garden-bark">20 de dezembro</span>
          <span className="font-script text-4xl leading-none text-garden-rose">às 19h</span>
        </div>
        <Image
          src="/images/jardim/owl.webp"
          alt="Corujinha rosa com coroa de flores sentada num galho"
          width={772}
          height={596}
          className="h-auto w-1/2 mix-blend-multiply"
        />
      </div>

      <Image
        src="/images/jardim/house-bunny.webp"
        alt="Casinha de jardim com cerquinha, flores e um coelhinho"
        width={1152}
        height={688}
        className="-mt-4 h-auto w-full mix-blend-multiply"
      />
    </div>
  )
}
