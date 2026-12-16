const assert = require('node:assert/strict')

// A separate synthetic visitor for each locale keeps this API matrix independent
// of the mobile browser's rate limit. Use the same default trip length as the UI.
module.exports = async function checkDirectoryChat(origin, locale) {
  const am = locale === 'am'
  const hotel = 'sample-sawla-gateway-hotel'
  const coffee = 'sample-oyda-buna-house'
  const guesthouse = 'sample-bulki-highland-guesthouse'
  const cases = [
    ['Jinka hotel directory', 'ጂንካ የሆቴል ማውጫ', []],
    ['Hotels in Jinka before visiting Sawla', 'ከሳውላ ጉዞ በፊት በጂንካ ሆቴል አለ?', []],
    ['Before visiting Sawla, are there hotels in Jinka?', 'በጂንካ ሆቴል አለ? ከሳውላ ጉዞ በፊት', []],
    ['Sawla coffee house directory', 'የሳውላ ቡና ቤት ማውጫ', []],
    ['Are there any coffee houses in Oyda?', 'በኦይዳ ቡና ቤት አለ?', [coffee]],
    ['Hotels in Sawla', 'በሳውላ ሆቴል አለ?', [hotel]],
    ['Hotels in Sawla before visiting Jinka', 'ከጂንካ ጉዞ በፊት በሳውላ ሆቴል አለ?', [hotel]],
    ['Hotels and guesthouses across Gofa', 'በጎፋ ዞን ሆቴሎችና የእንግዳ ማረፊያዎች አሉ?', [hotel, guesthouse]],
    ['Hotels in Sawla or Bulki?', 'በሳውላ ወይስ በቡልቂ ሆቴል አለ?', [], true],
    ['Gofa coffee house directory', 'የጎፋ ቡና ቤቶች ማውጫ', [coffee]],
    ['Jinka or Sawla hotel directory?', 'ጂንካ ወይስ ሳውላ የሆቴል ማውጫ?', [], true],
    ['Hawassa hotel directory', 'የሐዋሳ ሆቴል ማውጫ', []],
  ]
  for (const [enQuery, amQuery, expected, clarify] of cases) {
    const message = am ? amQuery : enQuery
    const response = await fetch(origin + '/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': am ? '192.0.2.12' : '192.0.2.11' },
      body: JSON.stringify({ locale, message, durationDays: 4 }),
    })
    assert.equal(response.status, 200, message)
    const { query, answer, citations, disclosures, budgetEstimate } = await response.json()
    assert.equal(query, message)
    assert.equal(budgetEstimate, undefined, message)
    assert.equal(disclosures.fxDisclosureNotice, undefined, message)
    assert.equal(disclosures.estimatesReferenced, false, message)
    assert.doesNotMatch(answer, /\b(?:ETB|USD)\b|\d[\d,.]*\s*(?:ብር|birr)|\$\d/i, message)
    assert.deepEqual(citations.map(c => c.slug).sort(), [...expected].sort(), message)
    assert.equal(disclosures.sampleRecordsReferenced, expected.length > 0, message)
    if (!expected.length) {
      assert.equal(disclosures.sampleRecordsNotice, undefined, message)
      assert.doesNotMatch(answer, /Sawla|ሳውላ|sample-|no hotels|no coffee houses/i, message)
      assert.match(answer, clarify
        ? (am ? /በየትኛው ከተማ/ : /which town/i)
        : (am ? /ተዛማጅ መዝገብ የለም/ : /demo directory has no matching listing/i), message)
      continue
    }
    assert.ok(disclosures.sampleRecordsNotice, message)
    assert.match(answer, am ? /የሙከራ መዝገቦች.*ክፍት ቦታ አልተረጋገጠም/ : /sample listings only.*availability are unverified/i, message)
    if (expected.includes(coffee)) assert.match(answer, am ? /ቡና ሥነ ሥርዓት/ : /coffee ceremony/i, message)
    for (const c of citations) {
      assert.equal(c.recordType, 'sample_test_record', message)
      assert.equal(c.canonicalPath, '/' + locale + '/directory/' + c.slug, message)
    }
  }
  console.log(locale, cases.length, 'directory API cases passed, exact samples, locations, disclosures and no budgets')
}
