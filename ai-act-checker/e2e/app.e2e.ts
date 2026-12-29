import { answer, expect, openExample, openPage, readDownload, test } from './fixtures'

const EU = ['For work, in the EU']
const USER = ['We only use it']
const NONE = ['None of these']

test('a CV filter is high risk, and the report says what to do', async ({ page }) => {
  await answer(page, [EU, USER, NONE, ['Jobs and staff'], ['It scores or profiles people'], NONE])
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This is a high-risk system')
  await expect(page.getByText('Annex III, point 4')).toBeVisible()

  await page.getByRole('button', { name: 'Check your readiness' }).click()
  for (const group of await page.getByRole('radiogroup').all()) {
    await group.getByRole('radio', { name: 'Done' }).check()
  }
  await page
    .getByRole('radiogroup', { name: 'Human oversight' })
    .getByRole('radio', { name: 'In progress' })
    .check()
  await page.getByRole('button', { name: 'Open the report' }).click()

  // 96%, but an essential step is open, so the report does not call it well prepared.
  await expect(page.getByText('96% · On the way')).toBeVisible()
  await expect(page.getByText('From 2 December 2027').first()).toBeVisible()
  await expect(page.getByText('Applies since 2 February 2025')).toBeVisible()
})

test('the wizard stops at once when the use is prohibited', async ({ page }) => {
  await answer(page, [EU, USER, ['Reads emotions at work or at school']])
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This use is prohibited')
  await expect(page.getByRole('navigation').getByRole('button', { name: 'Readiness' })).toBeDisabled()
  await page.getByRole('button', { name: 'Open the report' }).click()
  await expect(page.getByRole('heading', { name: 'Stop this use' })).toBeVisible()
})

test('one answer is enough when the AI Act does not apply', async ({ page }) => {
  await answer(page, [['Only for scientific research']])
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The AI Act does not cover this use')
})

test('a chatbot is limited risk and a spam filter minimal', async ({ page }) => {
  await answer(page, [EU, USER, NONE, NONE, ['It talks or writes with people']])
  await expect(page.getByText('Risk level: Limited risk')).toBeVisible()
  await answer(page, [EU, USER, NONE, NONE, NONE])
  await expect(page.getByText('Risk level: Minimal risk')).toBeVisible()
})

test('"None of these" and the other options exclude each other', async ({ page }) => {
  await answer(page, [EU, USER, NONE])
  await page.getByRole('button', { name: 'Back' }).click()
  const none = page.getByLabel('None of these')
  const scoring = page.getByLabel('Gives people a social score')
  await expect(none).toBeChecked()
  await scoring.check()
  await expect(none).not.toBeChecked()
  await none.check()
  await expect(scoring).not.toBeChecked()
})

test('a question without an answer cannot be skipped', async ({ page }) => {
  await page.goto('/?lang=en')
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByRole('status')).toHaveText('Choose an answer to go on.')
  await expect(page.getByText('Question 1 of')).toBeVisible()
})

test('changing the language keeps the page and the answers', async ({ page }) => {
  await openExample(page, 'CV screening')
  await openPage(page, 'Report')
  await expect(page.getByText('38% · Large gaps')).toBeVisible()
  await page.getByRole('button', { name: 'Ελληνικά' }).click()
  await expect(page.getByText('38% · Μεγάλα κενά')).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'el')
  await expect(page).toHaveTitle(/Έλεγχος ετοιμότητας/)
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'el')
})

test('the summary can be downloaded and copied', async ({ page, context }) => {
  await openExample(page, 'CV screening')
  await openPage(page, 'Report')

  const markdown = await readDownload(page, 'Download Markdown')
  expect(markdown.name).toBe('cv-screening-ai-act-summary.md')
  expect(markdown.text).toContain('- **Risk level:** High risk')

  const json = await readDownload(page, 'Download JSON')
  expect(json.name).toBe('cv-screening-ai-act-summary.json')
  expect(JSON.parse(json.text)).toMatchObject({ tier: { id: 'high' }, readiness: { score: 38 } })

  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.getByRole('button', { name: 'Copy as text' }).click()
  await expect(page.getByText('Copied')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(markdown.text)
})

test('a typed name never becomes part of the page', async ({ page }) => {
  await openExample(page, 'Spam filter')
  await openPage(page, 'Report')
  const attack = '<img src=x onerror="document.title=1"><script>alert(1)</script>'
  await page.getByLabel('Name of the AI system').fill(attack)
  await expect(page.getByText(attack)).toBeVisible()
  await expect(page.locator('main img, main script')).toHaveCount(0)
  await expect(page).not.toHaveTitle('1')
  const { text } = await readDownload(page, 'Download Markdown')
  expect(text).not.toContain('<img')
  expect(text).not.toContain('<script')
})

test('nothing but the language and the theme is kept', async ({ page, context }) => {
  await openExample(page, 'Επιλογή βιογραφικών', 'el')
  await openPage(page, 'Έκθεση')
  await page.getByLabel('Όνομα του συστήματος').fill('Μυστικό σύστημα')
  await page.getByRole('button', { name: 'Αλλαγή σε φωτεινό θέμα' }).click()
  await page.getByRole('button', { name: 'English' }).click()

  const kept = await page.evaluate(async () => ({
    local: { ...localStorage },
    session: { ...sessionStorage },
    databases: (await indexedDB.databases()).length,
  }))
  expect(kept).toEqual({
    local: { 'ai-act-readiness:language': 'en', 'ai-act-readiness:theme': 'light' },
    session: {},
    databases: 0,
  })
  expect(await context.cookies()).toEqual([])

  await page.reload()
  await expect(page.getByText('Question 1 of')).toBeVisible()
  await expect(page.getByRole('navigation').getByRole('button', { name: 'Report' })).toBeDisabled()
})

test('the simulator shows what each protection changes', async ({ page }) => {
  await page.goto('/?lang=en')
  await openPage(page, 'Attack simulator')
  const outcome = page.getByRole('status')
  await expect(outcome).toHaveText('The attack works')
  await page.getByLabel('Filter').check()
  await expect(outcome).toHaveText('Harder, but still possible')
  await page.getByLabel('Access rights').check()
  await expect(outcome).toHaveText('The attack fails here')

  // The same protections do nothing against a false document.
  await page.getByLabel('The false document').check()
  await expect(outcome).toHaveText('The attack works')
  await page.getByLabel('Approved documents').check()
  await expect(outcome).toHaveText('The attack fails here')
})

test('everything can be done with the keyboard', async ({ page }) => {
  await page.goto('/?lang=en')
  await page.getByLabel('For work, in the EU').focus()
  await page.keyboard.press('Space')
  await page.getByRole('button', { name: 'Next' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Who made the system, and who uses it?')
  // Screen readers start at the new question and not at the end of the old one.
  await expect(page.getByRole('main')).toBeFocused()
})
