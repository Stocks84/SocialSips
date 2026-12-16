import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { isNavActive, isTabBarActive, navHrefsForActive, playHubSection } from './nav-active.ts'

const hrefs = navHrefsForActive(['/feed', '/games', '/cocktails', '/games/new', '/memes', '/play', '/challenge'])

describe('isNavActive', () => {
  it('treats /games/new and /cocktails/new as Add, not Games or Drinks', () => {
    assert.equal(isNavActive('/games/new', '/games/new', hrefs), true)
    assert.equal(isNavActive('/cocktails/new', '/games/new', hrefs), true)
    assert.equal(isNavActive('/games/new', '/games', hrefs), false)
    assert.equal(isNavActive('/cocktails/new', '/cocktails', hrefs), false)
  })

  it('keeps list and detail pages on their own tabs', () => {
    assert.equal(isNavActive('/games', '/games', hrefs), true)
    assert.equal(isNavActive('/games/abc', '/games', hrefs), true)
    assert.equal(isNavActive('/cocktails', '/cocktails', hrefs), true)
    assert.equal(isNavActive('/cocktails/abc', '/cocktails', hrefs), true)
    assert.equal(isNavActive('/games', '/games/new', hrefs), false)
    assert.equal(isNavActive('/cocktails', '/games/new', hrefs), false)
  })

  it('does not highlight Feed on other tab routes', () => {
    assert.equal(isNavActive('/games', '/feed', hrefs), false)
    assert.equal(isNavActive('/feed', '/feed', hrefs), true)
  })
})

describe('navHrefsForActive', () => {
  it('adds /cocktails/new when the Add item is present', () => {
    assert.deepEqual(navHrefsForActive(['/games', '/games/new']), ['/games', '/games/new', '/cocktails/new'])
    assert.deepEqual(navHrefsForActive(['/games', '/feed']), ['/games', '/feed'])
  })
})

// ── Mobile tab bar (5 slots) ──
const TAB_HREFS = ['/feed', '/games', '/games/new', '/cocktails', '/memes']
const activeTabs = (path: string) => TAB_HREFS.filter((h) => isTabBarActive(path, h))

describe('isTabBarActive', () => {
  it('Play is active across the whole hub', () => {
    for (const p of ['/games', '/games/abc', '/play', '/play/dice', '/play/kings-cup', '/challenge', '/challenge/abc']) {
      assert.deepEqual(activeTabs(p), ['/games'], p)
    }
  })
  it('/games/new is Add, not Play', () => {
    assert.deepEqual(activeTabs('/games/new'), ['/games/new'])
  })
  it('/cocktails/new is Add, not Drinks', () => {
    assert.deepEqual(activeTabs('/cocktails/new'), ['/games/new'])
  })
  it('Feed, Drinks and Memes match themselves and their children', () => {
    assert.deepEqual(activeTabs('/feed'), ['/feed'])
    assert.deepEqual(activeTabs('/cocktails'), ['/cocktails'])
    assert.deepEqual(activeTabs('/cocktails/xyz'), ['/cocktails'])
    assert.deepEqual(activeTabs('/memes/123'), ['/memes'])
  })
  it('no tab is active on pages outside the bar', () => {
    for (const p of ['/settings/profile', '/admin/reports', '/help', '/profile/sam', '/gamesx', '/playground']) {
      assert.deepEqual(activeTabs(p), [], p)
    }
  })
})

describe('playHubSection', () => {
  it('returns the current segment per route', () => {
    assert.equal(playHubSection('/games'), 'games')
    assert.equal(playHubSection('/games/abc'), 'games')
    assert.equal(playHubSection('/play'), 'play')
    assert.equal(playHubSection('/play/dice'), 'play')
    assert.equal(playHubSection('/play/kings-cup'), 'play')
    assert.equal(playHubSection('/challenge'), 'challenge')
    assert.equal(playHubSection('/challenge/abc'), 'challenge')
  })
  it('is hidden on the Add flow, edit forms and everything else', () => {
    assert.equal(playHubSection('/games/new'), null)
    assert.equal(playHubSection('/games/abc/edit'), null)
    assert.equal(playHubSection('/feed'), null)
    assert.equal(playHubSection('/cocktails'), null)
    assert.equal(playHubSection('/gamesx'), null)
  })
})
