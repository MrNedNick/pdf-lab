import type { Page } from '@playwright/test'
import { expect, test } from './clean-console'
import { FIXTURES } from './fixtures.setup'
import { readPdf } from './read-pdf'

const nextTools = (page: Page) => page.getByRole('group', { name: 'Continue with this file in' })

test('merge, sign and compress one PDF before downloading it', async ({ page, isMobile }) => {
  const downloads: string[] = []
  const failedResponses: string[] = []
  page.on('download', (file) => downloads.push(file.suggestedFilename()))
  page.on('response', (response) => {
    if (response.status() >= 400) failedResponses.push(response.url())
  })

  await page.setViewportSize(isMobile ? { width: 360, height: 780 } : { width: 1280, height: 900 })
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('./')
  if (isMobile) await page.getByRole('button', { name: 'Switch to dark theme' }).click()
  await page.getByLabel('Choose PDFs or photos').setInputFiles([FIXTURES + 'scan.pdf', FIXTURES + 'beta.pdf'])
  await page.getByRole('button', { name: 'Merge 2 PDFs' }).click()
  await page.getByRole('button', { name: 'Move beta.pdf up' }).click()
  await nextTools(page).getByRole('button', { name: 'Sign' }).click()
  await expect(page.getByRole('heading', { name: 'Sign', exact: true })).toBeVisible()
  await expect(page.getByText('merged.pdf', { exact: true })).toBeVisible()
  await expect(page.getByText('· 4 pages', { exact: true })).toBeVisible()

  await page.getByRole('tab', { name: 'Type' }).click()
  await page.getByLabel('Your name').fill('Alex Morgan')
  await page.getByRole('button', { name: 'Use this signature' }).click()
  await expect(page.getByRole('img', { name: 'Your signature' })).toBeVisible()
  const overlay = page.getByLabel('Marks on page 1')
  const { width } = (await overlay.boundingBox())!
  await overlay.click({ position: { x: width * 0.6, y: width * 0.45 } })
  await expect(overlay.getByRole('button', { name: 'Signature' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(isMobile ? 360 : 1280)
  await nextTools(page).getByRole('button', { name: 'Compress' }).click()
  await expect(page.getByText('merged-signed.pdf', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: /^Compress —/ }).click()
  await expect(page.getByRole('status')).toContainText('pictures made smaller', { timeout: 20_000 })
  await nextTools(page).getByRole('button', { name: 'Organize pages' }).click()
  await expect(page.getByText('merged-signed-compressed.pdf', { exact: true })).toBeVisible()
  expect(downloads).toEqual([])

  const downloadEvent = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download PDF' }).click()
  const download = await downloadEvent
  expect(download.suggestedFilename()).toBe('merged-signed-compressed-organized.pdf')
  const pages = await readPdf(download)
  expect(pages).toHaveLength(4)
  expect(pages[0]).toMatchObject({ text: 'Beta 1', images: 1 })
  expect(pages.slice(1).map((page) => page.images)).toEqual([1, 1, 1])
  expect(failedResponses).toEqual([])
})

test('pass a single split range and start empty after reloading', async ({ page }) => {
  await page.goto('./split/')
  for (const number of [2, 3]) {
    await page.getByLabel('Choose a PDF').setInputFiles(FIXTURES + 'three.pdf')
    await expect(page.getByRole('button', { name: /files \(ZIP\)/ })).toBeVisible()
    await expect(nextTools(page)).toHaveCount(0)
    await page.getByLabel(/^Pages — for example/).fill(String(number))
    await nextTools(page).getByRole('button', { name: 'Organize pages' }).click()
    await expect(page.getByText(`three-pages-${number}.pdf`, { exact: true })).toBeVisible()
    await expect(page.getByRole('checkbox', { name: /^Page 1, position 1$/ })).toBeVisible()
    if (number === 3) {
      const downloadEvent = page.waitForEvent('download')
      await page.getByRole('button', { name: 'Download PDF' }).click()
      expect((await readPdf(await downloadEvent)).map((page) => page.text)).toEqual(['Page 3'])
    }
    await page.reload()
    await expect(page.getByLabel('Choose a PDF')).toBeAttached()
    await expect(nextTools(page)).toHaveCount(0)
    if (number === 2) await page.goBack()
  }
})

test('open a PDF made from photos directly in Sign', async ({ page }) => {
  await page.goto('./images/')
  await page.getByLabel('Choose images').setInputFiles([FIXTURES + 'phone-photo.jpg', FIXTURES + 'diagram.png'])
  await nextTools(page).getByRole('button', { name: 'Sign' }).click()
  await expect(page.getByText('images.pdf', { exact: true })).toBeVisible()
  await expect(page.getByText('· 2 pages', { exact: true })).toBeVisible()
  await expect(page.getByRole('img', { name: 'Page 1', exact: true })).toBeVisible()
})
