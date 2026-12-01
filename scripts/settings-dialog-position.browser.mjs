import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const css = await readFile(new URL('../src/features/settings/settings.css', import.meta.url), 'utf8')
const browser = await chromium.launch({ channel: 'msedge', headless: true })
try {
  const page = await browser.newPage()
  for (const viewport of [{ width: 1920, height: 880 }, { width: 1366, height: 768 }, { width: 390, height: 844 }, { width: 667, height: 300 }]) {
    await page.setViewportSize(viewport)
    // Tailwind's preflight clears the native dialog auto margin.
    await page.setContent(`<style>*,::before,::after{box-sizing:border-box;margin:0;padding:0}body{height:2400px}${css}</style><main class="settings-workspace"><dialog class="st-dialog" aria-labelledby="title"><h2 id="title">Hủy gói Premium cá nhân?</h2><p>Gói cá nhân sẽ bị chấm dứt ngay sau khi xác nhận. Quyền Premium từ tổ chức, nếu còn hiệu lực, vẫn được giữ. Thao tác này không tự thực hiện hoàn tiền.</p><div><button>Giữ nguyên</button><button>Xác nhận hủy gói cá nhân</button></div></dialog></main>`)
    await page.evaluate(() => { window.scrollTo(0, 500); document.querySelector('dialog').showModal() })
    const rect = await page.locator('dialog').boundingBox()
    assert.ok(Math.abs(rect.x + rect.width / 2 - viewport.width / 2) <= 2, `horizontal center at ${JSON.stringify(viewport)}: ${JSON.stringify(rect)}`)
    assert.ok(Math.abs(rect.y + rect.height / 2 - viewport.height / 2) <= 2, `vertical center at ${JSON.stringify(viewport)}: ${JSON.stringify(rect)}`)
    assert.ok(rect.x >= 0 && rect.y >= 0 && rect.x + rect.width <= viewport.width && rect.y + rect.height <= viewport.height, 'dialog remains inside viewport')
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('dialog').isVisible(), false)
  }
  console.log('PASS: settings confirmation centered on desktop, mobile, short screens and scrolled pages; Escape still closes')
} finally {
  await browser.close()
}
