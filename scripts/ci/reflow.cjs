const assert = require('node:assert/strict')

// Exercise the current state, including calculated amounts, receipts or errors.
// Restore the viewport so subsequent interactions still run at the original size.
module.exports = async function checkReflow(page, region) {
  const viewport = page.viewportSize()
  const previous = await page.evaluate(() => document.documentElement.style.fontSize)
  try {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
    await page.evaluate(() => document.fonts.ready.then(() => true))
    const layout = await region.evaluate(node => {
      const rect = node.getBoundingClientRect()
      return {
        pageWidth: document.documentElement.scrollWidth,
        inView: rect.width > 0 && rect.left >= 0 && rect.right <= 320,
        fits: node.scrollWidth <= node.clientWidth,
      }
    })
    assert.deepEqual(layout, { pageWidth: 320, inView: true, fits: true },
      'Enlarged text overflow on ' + page.url() + ' ' + JSON.stringify(layout))
  } finally {
    await page.evaluate(value => { document.documentElement.style.fontSize = value }, previous)
    await page.setViewportSize(viewport)
  }
}
