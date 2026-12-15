const assert = require('node:assert/strict')

// Check real keyboard order before entering any data or submitting a request.
module.exports = async function checkFormFocus(page) {
  const viewport = page.viewportSize()
  await page.setViewportSize({ width: 640, height: 360 })
  const enlarged = await page.addStyleTag({ content: 'html { font-size: 200% }' })
  try {
    const fields = page.locator('main form').locator('input:visible,select:visible,textarea:visible,button:visible')
    const count = await fields.count()
    assert.equal(count, new URL(page.url()).pathname.endsWith('/practical') ? 14 : 8)
    await fields.first().focus()
    for (let i = 0; i < count; i++) {
      if (i) await page.keyboard.press('Tab')
      const state = await fields.nth(i).evaluate(async el => {
        let y = scrollY
        for (let frames = 0, steady = 0; frames < 120; frames++) {
          await new Promise(resolve => requestAnimationFrame(resolve))
          steady = scrollY === y ? steady + 1 : 0
          y = scrollY
          if (steady === 5) break
          if (frames === 119) throw Error('Form scroll did not settle')
        }
        const { top, bottom } = el.getBoundingClientRect()
        const header = Math.max(0, document.querySelector('header').getBoundingClientRect().bottom)
        const labelTop = el.labels?.[0]?.getBoundingClientRect().top ?? top
        const style = getComputedStyle(el)
        return {
          control: el.id || el.tagName, top, bottom, labelTop, header, height: innerHeight,
          focused: el === document.activeElement && el.matches(':focus-visible'),
          outlined: parseFloat(style.outlineWidth) >= 2 && style.outlineStyle !== 'none' &&
            style.outlineColor !== 'rgba(0, 0, 0, 0)',
        }
      })
      assert.ok(state.focused && state.outlined && state.top >= state.header + 4 &&
        state.labelTop >= state.header &&
        state.bottom <= state.height - 4, JSON.stringify(state))
    }
    console.log(page.url(), count, 'demo controls passed keyboard focus at 200% in landscape')
  } finally {
    await enlarged.evaluate(el => el.remove())
    await page.setViewportSize(viewport)
  }
}
