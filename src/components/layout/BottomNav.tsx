'use client'
import Link, { useLinkStatus } from 'next/link'
import { usePathname } from 'next/navigation'
import { tabBarItems, isTabBarActive } from './navItems'
import AddNavButton from './AddNavButton'
import { Icon } from '@/components/ui/Icon'

/** Small bar under the tapped tab while its route loads (opacity pulse; static under reduced motion). */
function TabPending() {
  const { pending } = useLinkStatus()
  return <span aria-hidden="true" className={`mt-0.5 h-0.5 w-5 ${pending ? 'bg-ink-3 animate-tab-pending' : 'bg-transparent'}`} />
}

/**
 * Mobile app-style tab bar (below 1024px): 5 slots for everyone, admins included.
 * Admin lives in Settings (reached from the gear), Help in the legal footer, Games/Dice & cards/Dares under Play.
 */
export default function BottomNav() {
  const pathname = usePathname()
  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-rule bg-surface safe-bottom pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]"
      aria-label="Tab bar"
    >
      <ul className="grid grid-cols-5">
        {tabBarItems.map((i) => {
          const active = isTabBarActive(pathname, i.href)
          return (
            <li key={i.href} className="min-w-0">
              {i.href === '/games/new' ? (
                <AddNavButton variant="tab" active={active} />
              ) : (
                <Link
                  href={i.href}
                  aria-current={active ? 'page' : undefined}
                  title={i.label}
                  className={`relative flex h-[60px] flex-col items-center justify-center gap-[5px] min-w-0 font-semibold text-tab ${active ? 'text-accent' : 'text-ink-2 hover:text-ink'}`}
                >
                  {active && <span aria-hidden="true" className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-6 bg-accent" />}
                  <span className="relative flex h-[22px] w-[22px] items-center justify-center">
                    <Icon icon={i.icon} className="text-icon-lg" />
                  </span>
                  <span data-testid="tab-label" className="max-w-full px-0.5">{i.label}</span>
                  <TabPending />
                </Link>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
