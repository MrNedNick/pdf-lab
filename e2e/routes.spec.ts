import { expect, test } from './clean-console'

test('the home page lists every tool and opens one without a reload', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('PDF tools that never upload your files')
  await page.getByRole('link', { name: /Merge PDFs/ }).click()
  await expect(page).toHaveURL(/\/pdf-lab\/merge\/$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Merge PDFs' })).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('PDF tools that never upload your files')
})

test('a direct link to a tool opens it', async ({ page }) => {
  const response = await page.goto('./sign/')
  expect(response?.status()).toBe(200)
  await expect(page.getByRole('heading', { level: 1, name: 'Sign' })).toBeVisible()
})

test('an unknown address offers a way back to all tools', async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('./merge/unknown/')
  const heading = page.getByRole('heading', { level: 1, name: 'Page not found' })
  await expect(heading).toBeVisible()
  await expect(page).toHaveTitle('Page not found — PDF Lab')
  await page.getByRole('button', { name: /Switch to (dark|light) theme/ }).click()
  await page.reload()
  await expect(heading).toBeVisible()
  await page.getByRole('link', { name: 'All tools' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('PDF tools that never upload your files')
  await expect(page).toHaveTitle('PDF Lab — free PDF tools in your browser')
  await page.goBack()
  await expect(heading).toBeVisible()
  await expect(page).toHaveTitle('Page not found — PDF Lab')
})

test('the theme follows the toggle and survives a reload', async ({ page }) => {
  await page.goto('./')
  const dark = await page.evaluate(() => document.documentElement.classList.contains('dark'))
  await page.getByRole('button', { name: /Switch to (dark|light) theme/ }).click()
  await page.reload()
  expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(!dark)
})
