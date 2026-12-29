import { test as base, expect, type Page } from '@playwright/test'

/**
 * Every test also fails on a console error, on a violation of the Content Security Policy, and on
 * any request that leaves the site. The last one backs up the promise that no data is sent away.
 */
export const test = base.extend<{ watch: void }>({
  watch: [
    async ({ page, baseURL }, use) => {
      const problems: string[] = []
      page.on('pageerror', (error) => problems.push(`Error: ${error.message}`))
      page.on('console', (message) => {
        if (message.type() === 'error') problems.push(`Console: ${message.text()}`)
      })
      page.on('request', (request) => {
        const { protocol, origin } = new URL(request.url())
        const local = protocol === 'blob:' || origin === new URL(baseURL!).origin
        if (!local) problems.push(`Request to ${request.url()}`)
        if (request.method() !== 'GET') problems.push(`${request.method()} ${request.url()}`)
      })
      await use()
      expect(problems).toEqual([])
    },
    { auto: true },
  ],
})

export { expect }

/** Chooses the options with these titles, one list for each question. */
export async function answer(page: Page, steps: string[][]) {
  await page.goto('/?lang=en')
  for (const titles of steps) {
    for (const title of titles) await page.getByLabel(title).check()
    await page.getByRole('button', { name: /^(Next|Show the result)$/ }).click()
  }
}

export async function openExample(page: Page, title: string, lang: 'en' | 'el' = 'en') {
  await page.goto(`/?lang=${lang}`)
  await page.getByRole('main').getByRole('button', { name: title }).click()
}

export const openPage = (page: Page, name: string) =>
  page.getByRole('navigation').getByRole('button', { name, exact: true }).click()

/** Clicks something that downloads a file, and returns the name and the text of that file. */
export async function readDownload(page: Page, button: string) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: button, exact: true }).click(),
  ])
  const chunks: Buffer[] = []
  for await (const chunk of await download.createReadStream()) chunks.push(chunk as Buffer)
  return { name: download.suggestedFilename(), text: Buffer.concat(chunks).toString('utf8') }
}
