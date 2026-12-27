import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'CampusConnect – AI Academic Collaboration & Campus Intelligence',
  description: 'Connect with complementary teammates, discover capstone projects, and unlock hackathons, internships, and research opportunities.',
  icons: {
    icon: '/icon.svg',
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-study-paper font-sans text-stone-800 antialiased selection:bg-study-lavender selection:text-study-plum">
        {children}
      </body>
    </html>
  )
}
