import { chromium, expect } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const [baseUrl, outputDir] = process.argv.slice(2)
if (!baseUrl || !outputDir) throw new Error('Usage: node scripts/laptop-hud.browser.mjs <base-url> <output-dir>')
await mkdir(outputDir, { recursive: true })

const email = process.env.TIMELENS_QA_EMAIL
const password = process.env.TIMELENS_QA_PASSWORD
if (!email || !password) throw new Error('Set TIMELENS_QA_EMAIL and TIMELENS_QA_PASSWORD')

const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const viewport of [{ width: 1280, height: 720 }, { width: 1440, height: 900 }]) {
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce', serviceWorkers: 'block' })
    try {
      const page = await context.newPage()
      const size = String(viewport.width) + 'x' + viewport.height
      await page.goto(new URL('/quests', baseUrl).href)
      const decline = page.getByTestId('consent-decline')
      if (await decline.isVisible()) await decline.click()
      await page.locator('input[name="email"]').fill(email)
      await page.locator('input[name="password"]').fill(password)
      await page.locator('button[type="submit"]').click()
      await expect.poll(() => new URL(page.url()).pathname, { timeout: 30000 }).toBe('/quests')
      const journalOpener = page.locator('.lw-hud .lw-story-button')
      await expect(journalOpener).toBeVisible({ timeout: 60000 })
      await page.screenshot({ path: path.join(outputDir, size + '-hud.png') })
      await journalOpener.focus()
      await page.keyboard.press('Enter')
      const journal = page.locator('.lw-story-journal')
      const closeJournal = journal.locator('.lw-story-journal-head button')
      await expect(closeJournal).toBeFocused()
      await page.keyboard.press('Shift+Tab')
      await page.keyboard.press('Tab')
      await expect(closeJournal).toBeFocused()
      await journal.locator('.lw-story-sections button').last().click()
      await journal.locator('.lw-story-journal-body').evaluate(body => body.scrollTo(0, body.scrollHeight))
      await expect(closeJournal).toBeInViewport()
      await page.screenshot({ path: path.join(outputDir, size + '-journal.png') })
      await page.keyboard.press('Escape')
      await expect(journal).toHaveCount(0)
      await expect(journalOpener).toBeFocused()

      for (const [name, index] of [['atlas', 0], ['sources', 1]]) {
        const opener = page.locator('.lw-hud-actions button[aria-pressed]').filter({
          hasText: /Atlas|Tư liệu/,
        }).nth(index)
        await opener.click()
        const overlay = page.locator('.lw-overlay')
        if (name === 'atlas') {
          await expect(overlay.locator('[data-activity-item]')).toHaveCount(24)
          await expect(overlay.locator('[data-chain]')).toHaveCount(8)
          await expect(overlay.locator('[data-activity-item="A17"]')).toHaveAttribute('data-activity-status', 'LOCKED')
          await expect(overlay.locator('[data-chain="C06"]')).toHaveAttribute('data-unlocked', 'false')
        }
        const close = overlay.locator('.lw-overlay-head button')
        await expect(close).toBeFocused()
        await page.keyboard.press('Tab')
        await expect(overlay.locator('.lw-overlay-body')).toBeFocused()
        await overlay.locator('.lw-overlay-body').evaluate(body => body.scrollTo(0, body.scrollHeight))
        await expect(close).toBeInViewport()
        await page.screenshot({ path: path.join(outputDir, size + '-' + name + '.png') })
        await page.keyboard.press('Escape')
        await expect(overlay).toHaveCount(0)
        await expect(opener).toBeFocused()
      }
      await page.getByRole('button', { name: /Gặp người giữ trạm/ }).click()
      const talk = page.locator('.lw-dialog[data-target="KHA"]')
      await expect(talk.locator('.lw-close')).toBeFocused()
      await page.keyboard.press('Tab')
      await page.keyboard.press('e')
      await expect(talk).toBeVisible()
      await page.screenshot({ path: path.join(outputDir, size + '-npc.png') })
      await page.keyboard.press('Escape')
      await expect(talk).toHaveCount(0)
      console.log(size + ': HUD, journal, atlas, sources and NPC passed')
    } finally {
      await context.close()
    }
  }
} finally {
  await browser.close()
}
