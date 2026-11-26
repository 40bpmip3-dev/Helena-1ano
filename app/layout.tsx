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

export const metadata: Metadata = {
  title: 'Jardim da Helena | 1 ano',
  description:
    'Você está convidado para o Jardim da Helena! Festa de 1 ano no domingo, 20 de dezembro, às 19h. Confirme sua presença.',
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
