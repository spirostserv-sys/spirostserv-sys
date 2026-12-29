import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { expect, openExample, openPage, test } from './fixtures'

async function check(page: Page, screen: string) {
  // A colour that is still fading in would be measured halfway.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForTimeout(200)
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  const found = violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)
  expect.soft(found, `${screen}: accessibility`).toEqual([])
}

async function checkWidth(page: Page, screen: string) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect.soft(overflow, `${screen}: sideways scrolling`).toBeLessThanOrEqual(0)
}

const TEXT = {
  en: { example: 'CV screening', next: 'Next', change: 'Change the answers', pages: ['Readiness', 'Report', 'Attack simulator'], risk: 'Risk level' },
  el: { example: 'Επιλογή βιογραφικών', next: 'Επόμενο', change: 'Αλλαγή απαντήσεων', pages: ['Ετοιμότητα', 'Έκθεση', 'Προσομοιωτής'], risk: 'Κίνδυνος' },
}

/** Opens every page and every question of an example, and calls `look` on each. */
async function visitAll(page: Page, lang: 'en' | 'el', look: (page: Page, name: string) => Promise<void>) {
  const { example, next, change, pages, risk } = TEXT[lang]
  await openExample(page, example, lang)
  await look(page, `${lang} result`)
  for (const name of pages) {
    await openPage(page, name)
    await look(page, `${lang} ${name}`)
  }
  await openPage(page, risk)
  await page.getByRole('button', { name: change }).click()
  for (let step = 1; step <= 6; step += 1) {
    await look(page, `${lang} question ${step}`)
    if (step < 6) await page.getByRole('button', { name: next, exact: true }).click()
  }
}

for (const lang of ['en', 'el'] as const) {
  for (const theme of ['dark', 'light'] as const) {
    test(`every screen meets WCAG 2.2 AA checks (${lang}, ${theme})`, async ({ page }) => {
      await page.addInitScript((value) => localStorage.setItem('ai-act-readiness:theme', value), theme)
      await visitAll(page, lang, check)
    })
  }

  test(`the smallest phones need no sideways scrolling (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await visitAll(page, lang, checkWidth)
  })
}
