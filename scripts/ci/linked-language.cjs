const assert = require('node:assert/strict')

// A direct load can scroll to a card before the map fails. A late collapse
// must not hide the focused heading. Exercise the real header in both directions.
module.exports = async function checkLinkedLanguage(context, origin, locale) {
  const other = locale === 'en' ? 'am' : 'en'
  const name = other === 'am' ? 'Switch to Amharic' : 'Switch to English'
  const page = await context.newPage()
  await page.route('https://tiles.openfreemap.org/styles/liberty', route => route.abort('blockedbyclient'))

  async function check(lang, path) {
    await page.waitForURL(origin + '/' + lang + path)
    await page.waitForLoadState('networkidle')
    const id = path.split('#')[1]
    const card = page.locator('#' + id)
    assert.equal(await page.locator('html').getAttribute('lang'), lang)
    await page.waitForFunction(slug => {
      const section = document.getElementById(slug)
      const rect = section?.querySelector('h2,h3')?.getBoundingClientRect()
      return section && section === document.activeElement && rect &&
        rect.top >= Math.max(0, document.querySelector('header').getBoundingClientRect().bottom) &&
        rect.bottom <= innerHeight
    }, id)
    assert.equal(await card.count(), 1)
    if (path.startsWith('/map#')) assert.match(await card.innerText(), /GPX/)
  }

  for (const path of [
    '/map#sawla-to-bulki-cloud-ridge-corridor',
    '/plan/builder#jinka-to-sawla-maze',
    '/plan#banking-telebirr-and-mobile-connectivity',
  ]) {
    await page.goto(origin + '/' + locale + path)
    await check(locale, path)
    await page.getByRole('link', { name }).tap()
    await check(other, path)
  }
  await page.close()
  console.log(locale, 'linked map, planner and practical headings retained focus across language changes')
}
