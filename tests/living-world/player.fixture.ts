import {test as base} from '@playwright/test'
export * from '@playwright/test'

/** Existing journey tests choose the default visitor through the real first-run UI. */
export const test=base.extend({
 page:async({page},providePage)=>{
  await page.addLocatorHandler(page.locator('.lw-player-picker'),async()=>{
   await page.getByRole('radio',{name:/Nam/}).check()
   await page.getByRole('button',{name:/Bắt đầu với nhân vật này/}).click()
  })
  await providePage(page)
 },
})
