import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'

const geist = Geist({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Kiswa Health Centre — Doctor Dashboard',
  description: 'Maternal care management system for Kiswa Health Centre, Kampala',
}

// Root layout — applies font and base theme to every page __Lizz
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='en' className={`${geist.className} h-full`}>
      <body className='min-h-full bg-background text-foreground'>{children}</body>
    </html>
  )
}
