import { test, expect } from '@playwright/test'

const USER_LABELS = ['Feed', 'Play', 'Add', 'Drinks', 'Memes']
const WIDTHS = [360, 375, 390] as const

async function passAgeGate(page: import('@playwright/test').Page, dest = '/feed') {
  await page.goto(dest)
  if (page.url().includes('/age-gate')) {
    await page.locator('#dob').fill('1990-01-01')
    await Promise.all([
      page.waitForURL(new RegExp(dest.replace('/', '\\/'))).catch(() => {}),
      page.locator('form button[type=submit], form button').first().click(),
    ])
  }
}

/** True when the CSS ellipsis is in use or the glyphs overflow the box. */
async function overflowPx(locator: import('@playwright/test').Locator) {
  return locator.evaluate((el) => Math.ceil(el.scrollWidth - el.clientWidth))
}

/** The Add label must share a vertical position with the other tab labels (within 1px). */
async function assertAddLabelAligns(nav: import('@playwright/test').Locator) {
  const add = nav.getByTestId('nav-add').getByTestId('tab-label')
  const addBox = await add.boundingBox()
  expect(addBox, 'Add tab label should be visible').toBeTruthy()
  const offsets: { label: string; top: number }[] = []
  for (const label of await nav.getByTestId('tab-label').all()) {
    const box = await label.boundingBox()
    expect(box).toBeTruthy()
    const text = (await label.innerText()).trim()
    const delta = Math.abs(box!.y - addBox!.y)
    offsets.push({ label: text, top: delta })
    expect(delta, `${text} label top vs Add`).toBeLessThanOrEqual(1)
  }
  return offsets
}

test.describe('mobile tab bar labels', () => {
  test.use({ storageState: { cookies: [], origins: [] } })

  for (const width of WIDTHS) {
    test(`the 5 tab labels read in full at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await passAgeGate(page, '/feed')
      await page.goto('/feed')
      const nav = page.locator('nav[aria-label="Tab bar"]')
      await expect(nav).toBeVisible()
      const labels = nav.getByTestId('tab-label')
      await expect(labels).toHaveText(USER_LABELS)
      await expect(nav.getByTestId('nav-admin')).toHaveCount(0)
      await expect(nav.getByRole('listitem')).toHaveCount(5)
      for (const label of await labels.all()) {
        expect(await overflowPx(label), await label.innerText()).toBeLessThanOrEqual(1)
      }
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      expect(extra).toBeLessThanOrEqual(1)
      await assertAddLabelAligns(nav)
    })
  }
})

test.describe('mobile tab bar geometry and Play hub', () => {
  test.use({ storageState: { cookies: [], origins: [] } })

  test('the bar is 60px tall, with no Sign out in the header', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await passAgeGate(page, '/feed')
    await page.goto('/feed')
    const nav = page.locator('nav[aria-label="Tab bar"]')
    const box = await nav.boundingBox()
    // 60px cell + 1px top border (the safe-area inset is 0 in desktop Chromium)
    expect(Math.round(box!.height)).toBeGreaterThanOrEqual(60)
    expect(Math.round(box!.height)).toBeLessThanOrEqual(62)
    await expect(page.getByRole('button', { name: 'Sign out' })).toHaveCount(0)
    await expect(page.getByTestId('gear-report-count')).toHaveCount(0)
  })

  const HUB: { path: string; segment: string }[] = [
    { path: '/games', segment: 'Games' },
    { path: '/play', segment: 'Dice & cards' },
    { path: '/play/dice', segment: 'Dice & cards' },
    { path: '/play/kings-cup', segment: 'Dice & cards' },
    { path: '/challenge', segment: 'Dares' },
  ]
  for (const { path, segment } of HUB) {
    test(`${path}: Play tab active and "${segment}" segment current`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 780 })
      await passAgeGate(page, path)
      await page.goto(path)
      const nav = page.locator('nav[aria-label="Tab bar"]')
      await expect(nav.locator('a[href="/games"]')).toHaveAttribute('aria-current', 'page')
      await expect(nav.locator('a[href="/feed"]')).not.toHaveAttribute('aria-current', 'page')
      const hub = page.locator('nav[aria-label="Play sections"]')
      await expect(hub).toBeVisible()
      await expect(hub.getByRole('listitem')).toHaveCount(3)
      await expect(hub.locator('[aria-current="page"]')).toHaveText(segment)
      await expect(hub.locator('[role="tab"], [role="tablist"]')).toHaveCount(0)
    })
  }

  test('the Play hub control is hidden on the feed and on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 })
    await passAgeGate(page, '/feed')
    await page.goto('/feed')
    await expect(page.locator('nav[aria-label="Play sections"]')).toHaveCount(0)
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/play')
    await expect(page.locator('nav[aria-label="Play sections"]')).toBeHidden()
  })
})
