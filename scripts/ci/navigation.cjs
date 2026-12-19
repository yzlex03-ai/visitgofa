const assert = require('node:assert/strict')

module.exports = async function checkNavigation(page, labels) {
  const nav = page.getByRole('navigation', { name: labels.mobile, exact: true })
  assert.ok(await nav.isVisible())
  const sizes = await nav.getByRole('link').evaluateAll(links =>
    links.map(link => link.getBoundingClientRect().height))
  // Five main sections plus News, Search and Map.
  assert.equal(sizes.length, 8)
  assert(sizes.every(height => height >= 44), sizes.join(', '))
  const skip = page.getByRole('link', { name: labels.skip, exact: true })
  await page.keyboard.press('Tab')
  assert(await skip.evaluate(node => {
    const rect = node.getBoundingClientRect()
    return document.activeElement === node && rect.left >= 0 && rect.right <= innerWidth &&
      rect.top >= 0 && rect.height >= 24 && document.elementFromPoint(rect.left + 8, rect.top + 8) === node
  }), 'First Tab must show the skip link above the sticky header')
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => document.activeElement?.id === 'main-content')
  await page.keyboard.press('Tab')
  await page.waitForFunction(() => {
    const node = document.activeElement
    if (!node?.closest('main')) return false
    const rect = node.getBoundingClientRect()
    return rect.top >= document.querySelector('header').getBoundingClientRect().bottom &&
      rect.bottom <= innerHeight
  })
  console.log('Keyboard skip reached visible content, eight mobile targets at least 44px tall')
}
