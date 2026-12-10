'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { playHubSection, type PlayHubSection } from '@/lib/nav-active'

const SEGMENTS: readonly { key: PlayHubSection; label: string; href: string }[] = [
  { key: 'games', label: 'Games', href: '/games' },
  { key: 'play', label: 'Dice & cards', href: '/play' },
  { key: 'challenge', label: 'Dares', href: '/challenge' },
]

/**
 * Mobile-only (below 1024px) switcher for the Play hub: Games | Dice & cards | Dares.
 * Plain links to the existing routes, so it is a <nav> with aria-current, not ARIA tabs.
 * Rendered once from the (main) layout so it also shows on detail pages and loading states, and stays
 * put while moving between sections. Hidden outside the hub, on /games/new and on game edit forms.
 */
export default function PlayHubNav() {
  const current = playHubSection(usePathname())
  if (!current) return null
  return (
    <nav aria-label="Play sections" className="lg:hidden -mt-5 mb-6 border-b border-rule" data-testid="play-hub-nav">
      <ul className="grid grid-cols-3">
        {SEGMENTS.map((s) => {
          const active = s.key === current
          return (
            <li key={s.key} className="min-w-0">
              <Link
                href={s.href}
                aria-current={active ? 'page' : undefined}
                className={`relative flex h-12 items-center justify-center px-1 text-[15px] leading-5 font-semibold whitespace-nowrap ${active ? 'text-ink' : 'text-ink-2 hover:text-ink'}`}
              >
                {s.label}
                {active && <span aria-hidden="true" className="absolute inset-x-3 -bottom-px h-0.5 bg-accent" />}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
