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

module.exports.checkValidationFocus = async function checkValidationFocus(
  page,
  endpoint,
  locale,
  labels,
  guide,
) {
  const expected = guide
    ? [
        ['visitorName', 'guide-visitor-name'],
        ['visitorEmail', 'guide-visitor-email'],
        ['targetStartDate', 'guide-start-date'],
        ['specialRequirements', 'guide-special-requirements'],
      ]
    : [
        ['visitorName', 'inquiry-visitor-name'],
        ['visitorEmail', 'inquiry-visitor-email'],
        ['travelDateWindow', 'inquiry-travel-date'],
        ['message', 'inquiry-message'],
      ]
  const submit = page.locator('main form button[type=submit]')
  const pending = page.waitForResponse(
    response =>
      response.url() === endpoint && response.request().method() === 'POST',
  )
  await submit.focus()
  await page.keyboard.press('Enter')
  const response = await pending
  const body = await response.json()
  assert.equal(response.status(), 400)
  assert.equal(body.code, 'VALIDATION_ERROR')
  assert.equal('referenceCode' in body, false)
  assert.deepEqual(Object.keys(body.fieldErrors), expected.map(([field]) => field))

  const first = page.locator('#' + expected[0][1])
  await page.waitForFunction(
    id => document.activeElement?.id === id,
    expected[0][1],
  )
  assert.equal(await first.getAttribute('aria-invalid'), 'true')
  assert.ok(await first.evaluate(element => element.matches(':focus-visible')))

  for (const [field, id] of expected) {
    const control = page.locator('#' + id)
    const errorId = await control.getAttribute('aria-describedby')
    assert.equal(errorId, id + '-error')
    const error = page.locator('#' + errorId)
    await error.waitFor()
    assert.equal(
      (await error.innerText()).trim(),
      locale === 'am' ? labels.fieldErrorCheck : body.fieldErrors[field][0],
    )
  }

  await page.keyboard.press('Tab')
  assert.equal(
    await page.evaluate(() => document.activeElement?.id),
    expected[1][1],
  )
  console.log(
    locale,
    guide ? 'guide' : 'inquiry',
    'validation focused the first invalid field and linked all field errors',
  )
}
