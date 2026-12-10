import type { Metadata, Viewport } from 'next'
import { siteUrl } from '@/lib/site-url'
import { DM_Serif_Display, Playfair_Display_SC, Libre_Franklin } from 'next/font/google'
import { config as faConfig } from '@fortawesome/fontawesome-svg-core'
import '@fortawesome/fontawesome-svg-core/styles.css' // local file from node_modules; no runtime <style> injection
import './globals.css'
import ServiceWorkerRegister from '@/components/layout/ServiceWorkerRegister'
import LegalFooter from '@/components/layout/LegalFooter'

faConfig.autoAddCss = false

/** Fonts are self-hosted by next/font (no remote font requests, CSP unchanged). */
const display = DM_Serif_Display({
  weight: '400', style: ['normal', 'italic'],
  subsets: ['latin', 'latin-ext'], variable: '--font-dm-serif', display: 'swap',
})
const caps = Playfair_Display_SC({
  weight: '700',
  subsets: ['latin', 'latin-ext'], variable: '--font-playfair-sc', display: 'swap',
})
const sans = Libre_Franklin({ // variable font, wght 100–900; we use 400/500/600
  subsets: ['latin', 'latin-ext'], variable: '--font-libre-franklin', display: 'swap',
})

/* ─── SEO + Social Metadata ─────────────────────────────────────────────── */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: 'Social Sips — Share Drinking Games & Drinks',
    template: '%s | Social Sips',
  },
  description:
    'Share drinking games and drink recipes with friends. ' +
    'Rated by hangover severity. Play responsibly. 18+.',
  keywords: [
    'drinking games',
    'cocktail recipes',
    'party games',
    'beer pong',
    'social drinking',
    'hangover rating',
    'drinking game community',
  ],
  authors: [{ name: 'Social Sips Team' }],
  creator: 'Social Sips',
  applicationName: 'Social Sips',

  // PWA manifest
  manifest: '/manifest.json',

  // Apple PWA meta
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Social Sips',
  },

  // Open Graph (link previews on Slack, iMessage, etc.)
  openGraph: {
    type: 'website',
    url: '/',
    title: 'Social Sips — Share Drinking Games & Drinks',
    description:
      'The community for drinking games, drinks and good times. 18+ only.',
    siteName: 'Social Sips',
    // images: [{ url: '/images/og-image.png', width: 1200, height: 630 }],
  },

  // Twitter card
  twitter: {
    card: 'summary_large_image',
    title: 'Social Sips',
    description:
      'The community for drinking games, drinks and good times.',
    // images: ['/images/og-image.png'],
  },

  // Robots
  robots: {
    index: true,
    follow: true,
  },
}

/* ─── Viewport + Theme Color ─────────────────────────────────────────────── */
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Lets the page draw under the iPhone notch / home indicator so env(safe-area-inset-*) reports real values.
  // The tab bar (.safe-bottom + side insets) and the header (.safe-top) pad for them.
  viewportFit: 'cover',
  // No maximumScale / userScalable: pinch-zoom must stay available (WCAG 1.4.4 Resize Text).
  // iOS focus-zoom is avoided instead by keeping form controls at 16px (see .input in globals.css).
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0F2A22' },
    { media: '(prefers-color-scheme: light)', color: '#0F2A22' }, // always dark
  ],
}

/* ─── Root Layout ────────────────────────────────────────────────────────── */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`dark ${display.variable} ${caps.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        {/* ── PWA / iOS meta tags not yet in Next.js metadata API ── */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="msapplication-TileColor" content="#0F2A22" />
        <meta name="msapplication-tap-highlight" content="no" />

        {/* Apple touch icons — replace with real assets later */}
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/icon-180x180.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/icons/icon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/icons/icon-16x16.png" />
      </head>
      <body className="font-sans antialiased min-h-dvh flex flex-col">
        {/*
         * TODO: Wrap children in a <Providers> component once auth is set up.
         * Providers will include:
         *   - Supabase auth context
         *   - Toast/notification provider (e.g. react-hot-toast)
         *   - Any global modal providers
         *
         * Example:
         *   <Providers>
         *     {children}
         *   </Providers>
         */}
        {children}
        <LegalFooter />
        <ServiceWorkerRegister />
      </body>
    </html>
  )
}
