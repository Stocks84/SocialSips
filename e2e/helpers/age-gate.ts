import type { Page } from '@playwright/test'

/** Open `dest`, and if the age gate shows, enter an adult date of birth and submit. */
export async function passAgeGate(page: Page, dest = '/feed') {
  await page.goto(dest)
  if (page.url().includes('/age-gate')) {
    await page.locator('#dob').fill('1990-01-01')
    await Promise.all([
      page.waitForURL(new RegExp(dest.replace('/', '\\/'))).catch(() => {}),
      page.locator('form button[type=submit], form button').first().click(),
    ])
  }
}
