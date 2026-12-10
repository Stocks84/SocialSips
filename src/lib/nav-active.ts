/** Paths that belong to the Add control, so /cocktails/new highlights Add rather than Drinks. */
export const ADD_HREFS = ['/games/new', '/cocktails/new'] as const

/** Include both Add destinations in the "best match" set used by isNavActive. */
export function navHrefsForActive(hrefs: readonly string[]): string[] {
  return hrefs.includes('/games/new') && !hrefs.includes('/cocktails/new')
    ? [...hrefs, '/cocktails/new']
    : [...hrefs]
}

/**
 * A tab is active if the path is that tab's href or a child of it, unless a
 * longer nav href is a better match (/games/new is Add, not Games; /games/123 is Games).
 * The Add item (href /games/new) is also active on /cocktails/new.
 */
export function isNavActive(pathname: string, href: string, hrefs: readonly string[]): boolean {
  const isAdd = href === '/games/new'
  const aliases: readonly string[] = isAdd ? ADD_HREFS : [href]
  if (!aliases.some((h) => pathname === h || pathname.startsWith(`${h}/`))) return false
  return !hrefs.some(
    (other) =>
      !aliases.includes(other) &&
      other.length > href.length &&
      (pathname === other || pathname.startsWith(`${other}/`)),
  )
}

/** Route prefixes that belong to the mobile Play hub (Games, Dice & cards, Dares). */
export const PLAY_HUB_PREFIXES = ['/games', '/play', '/challenge'] as const

function under(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`)
}

/**
 * Active state for the 5-slot mobile tab bar. Unlike the desktop nav, the Play tab (href `/games`)
 * covers the whole hub: /games/*, /play/* and /challenge/*, except /games/new, which is Add.
 * /cocktails/new is Add too, so it does not light up Drinks.
 */
export function isTabBarActive(pathname: string, href: string): boolean {
  const isAddPath = ADD_HREFS.some((h) => under(pathname, h))
  if (href === '/games/new') return isAddPath
  if (isAddPath) return false
  if (href === '/games') return PLAY_HUB_PREFIXES.some((p) => under(pathname, p))
  return under(pathname, href)
}

export type PlayHubSection = 'games' | 'play' | 'challenge'

/**
 * Which Play hub segment is current, or null when the hub control should not show
 * (anywhere outside the hub, the Add flow /games/new, and game edit forms).
 */
export function playHubSection(pathname: string): PlayHubSection | null {
  if (under(pathname, '/games/new')) return null
  if (/^\/games\/[^/]+\/edit(\/|$)/.test(pathname)) return null
  if (under(pathname, '/games')) return 'games'
  if (under(pathname, '/play')) return 'play'
  if (under(pathname, '/challenge')) return 'challenge'
  return null
}
