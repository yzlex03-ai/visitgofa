const assert = require('node:assert/strict')

// Reuse the Search panel at 320 CSS pixels with enlarged text and All selected.
module.exports = async function checkSearchDisclosures(panel, labels, locale, fits) {
  const am = locale === 'am'
  const origin = new URL(panel.page().url()).origin
  const box = panel.getByRole('searchbox')
  const cards = panel.getByRole('article')

  async function search(q, type = 'all') {
    const params = new URLSearchParams({ locale, q, type, limit: 18 })
    const response = await fetch(origin + '/api/search?' + params)
    assert.equal(response.status, 200)
    const { results } = await response.json()
    assert.ok(results.every(r => r.locale === locale && r.canonicalPath.startsWith('/' + locale + '/')))
    return results
  }

  async function display(q, results) {
    await box.fill(q)
    if (results.length) {
      await panel.locator('article a[href="' + results[0].canonicalPath + '"]').first().waitFor()
    } else {
      await panel.getByText(labels.noSearchResults).waitFor()
    }
    assert.deepEqual(await cards.locator('a').evaluateAll(links => links.map(a => a.getAttribute('href'))),
      results.map(r => r.canonicalPath), q)
    await fits()
  }

  const hotel = 'sample-sawla-gateway-hotel'
  for (const q of am ? ['የሳውላ ሆቴል ስልክ', 'ሳውላ ሆቴል ዋጋ'] : ['Sawla hotel phone number', 'Sawla hotel price']) {
    const results = await search(q)
    assert.deepEqual(results.map(r => r.slug), [hotel], q)
    const [sample] = results
    assert.equal(sample.recordType, 'sample_test_record')
    assert.equal(sample.verificationStatus, 'pending_review')
    assert.doesNotMatch(JSON.stringify(sample.metadata), /price|phone|email|estimated|budget/i)
    assert.match(sample.disclosure, am ? /ዋጋ.*የእውቂያ መረጃ.*አልተረጋገጠም/ : /prices.*contact details.*availability.*unverified/i)
    await display(q, results)
    assert.ok(await cards.getByText(labels.badgeSample, { exact: true }).isVisible())
    assert.ok(await cards.getByText(sample.disclosure, { exact: true }).isVisible())
  }

  for (const [q, slug] of [
    [am ? 'ሳውላ ማረፊያ' : 'Sawla accommodation', hotel],
    [am ? 'ቡልቂ ማረፊያ' : 'Bulki lodging', 'sample-bulki-highland-guesthouse'],
    [am ? 'የሳውላ አስጎብኚ ስልክ' : 'Sawla local guide phone', 'sample-demba-gofa-heritage-guide'],
    [am ? 'የሳውላ አስጎብኚ ድርጅት ስልክ' : 'Sawla tour operator contact', 'sample-gofa-expeditions-operator'],
    [am ? 'ሳውላ 4x4 ዋጋ' : 'Sawla 4x4 price', 'sample-gofa-4x4-overland'],
    [am ? 'ጂንካ 4x4 ዋጋ' : 'Jinka 4x4 price', null],
  ]) {
    const results = await search(q)
    assert.deepEqual(results.map(r => r.slug), slug ? [slug] : [], q)
    await display(q, results)
  }

  const unknown = am ? 'ጂንካ ሆቴል ስልክ' : 'Jinka hotel contact'
  assert.deepEqual(await search(unknown), [])
  await display(unknown, [])
  assert.deepEqual(await search(unknown, 'business'), [])
  assert.deepEqual((await search(am ? 'ሆቴሎች' : 'Hotels')).map(r => r.slug), [hotel])
  const lodging = await search(am ? 'ጎፋ ማረፊያ' : 'Gofa accommodation')
  assert.deepEqual(lodging.map(r => r.slug).sort(), ['sample-bulki-highland-guesthouse', hotel])
  const airport = await search(am ? 'አርባ ምንጭ አውሮፕላን ማረፊያ' : 'Arba Minch airport')
  assert.ok(airport.some(r => r.slug === 'arba-minch-to-sawla'))
  const directory = await search('', 'business')
  assert.equal(directory.length, 8)
  for (const sample of directory) {
    assert.ok(sample.disclosure && !('priceBand' in sample.metadata))
    assert.equal((await search(sample.title))[0]?.slug, sample.slug)
  }

  const budget = am ? 'የጉዞ በጀት' : 'Gofa trip budget'
  const results = await search(budget)
  assert.ok(!results.some(r => r.entityType === 'business'))
  const estimate = results[0]
  assert.equal(estimate.entityType, 'itinerary')
  assert.equal(estimate.recordType, 'planning_estimate')
  assert.equal(estimate.metadata.isEstimateOnly, true)
  assert.match(estimate.disclosure, am ? /ግምት.*ወቅታዊ ዋጋ/ : /estimate.*current price/i)
  await display(budget, results)
  assert.ok(await cards.first().getByText(labels.badgeEstimate, { exact: true }).isVisible())
  assert.ok(await cards.first().getByText(estimate.disclosure, { exact: true }).isVisible())

  const pair = am ? 'ሳውላና ቡልቂ' : 'Sawla and Bulki'
  const trails = await search(pair)
  assert.equal(trails[0].canonicalPath, '/' + locale + '/map#sawla-to-bulki-cloud-ridge-corridor')
  await display(pair, trails)
  assert.match(trails[0].disclosure, /GPX/)
  assert.ok(await cards.first().getByText(trails[0].disclosure, { exact: true }).isVisible())

  const town = am ? 'ሳውላ ከተማና ገበያ' : 'Sawla town and market'
  const townResults = await search(town)
  assert.equal(townResults[0]?.slug, 'sawla-highland-skyline-and-market')
  await display(town, townResults)

  const guide = am ? 'ቱርሞ' : 'Turmo'
  const sources = await search(guide)
  assert.equal(sources[0].verificationStatus, 'source_reviewed')
  assert.equal(sources[0].disclosure, undefined)
  await display(guide, sources)
  assert.ok(await cards.first().getByText(labels.badgeVerified, { exact: true }).isVisible())
  console.log(locale, 'Search API and mobile disclosures passed for samples, estimates and sourced guides')
}
