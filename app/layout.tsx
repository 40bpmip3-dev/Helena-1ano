import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { DM_Serif_Display, Great_Vibes, Lora } from 'next/font/google'
import './globals.css'
import { Suspense } from 'react'

const lora = Lora({
  subsets: ['latin'],
  variable: '--font-lora',
  display: 'swap',
})

const dmSerif = DM_Serif_Display({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-dm-serif',
  display: 'swap',
})

const greatVibes = Great_Vibes({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-great-vibes',
  display: 'swap',
})

const SHARE_TITLE = 'Jardim da Helena · 1 aninho'
const SHARE_DESCRIPTION =
  'Venha celebrar com a gente! Domingo, 20 de dezembro, às 19h, no Buffet Só Folia. Confirme sua presença.'

// Endereço público do site (a Vercel informa sozinha); usado para o link da imagem de compartilhamento.
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : 'http://localhost:3000'

// A imagem de compartilhamento (WhatsApp, Instagram etc.) é o arquivo app/opengraph-image.jpg.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Jardim da Helena | 1 ano',
  description: SHARE_DESCRIPTION,
  openGraph: {
    title: SHARE_TITLE,
    description: SHARE_DESCRIPTION,
    siteName: 'Jardim da Helena',
    locale: 'pt_BR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: SHARE_TITLE,
    description: SHARE_DESCRIPTION,
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#d4609a',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${lora.variable} ${dmSerif.variable} ${greatVibes.variable} bg-background`}
    >
      <body className="font-sans antialiased">
        <Suspense fallback={null}>{children}</Suspense>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
