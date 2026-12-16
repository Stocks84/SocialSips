import { test, expect } from '@playwright/test'
import { passAgeGate } from '../helpers/age-gate'

test.describe('welcome prompt', () => {
  test.use({ storageState: { cookies: [], origins: [] } })

  test('signed-out visitors never see the first-visit welcome card', async ({ page }) => {
    await passAgeGate(page, '/feed')
    await expect(page.getByTestId('welcome-prompt')).toHaveCount(0)
    await page.goto('/games')
    await expect(page.getByTestId('welcome-prompt')).toHaveCount(0)
  })
})
