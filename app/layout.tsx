import './globals.css'
import type { Metadata, Viewport } from 'next'
export const metadata: Metadata = { title: 'Gambit Arena — Catur FPS 3D', description: 'Catur 3D di mana setiap tangkapan diselesaikan lewat duel tembak orang pertama.' }
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#3a1d12' }
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="id"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Nunito:wght@600;800&display=swap" /></head><body>{children}</body></html>)
}
