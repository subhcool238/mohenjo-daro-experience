import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import data from '../src/history/registry.json' with { type: 'json' }
import { cardContent } from '../src/history/cards.ts'

const brief = readFileSync(new URL('../PROJECT_BRIEF.md', import.meta.url), 'utf8').split(/\r?\n/)

test('every card in the original table has the specified zone, plus one separate foundation', () => {
  const objects = Object.values(data.cards).filter(c => c.type === 'object')
  assert.equal(objects.length, 10)
  for (const line of brief.slice(308,318)) {
    const [title, zone] = line.split('\t')
    assert.ok(objects.some(c => c.title === title && c.zone === Number(zone)), title)
  }
  assert.equal(Object.keys(data.cards).length, 11)
  assert.equal(data.cards.foundation.type, 'architecture')
  assert.equal(data.cards.foundation.zone, 3)
  assert.match(data.cards.brick.guess, /sounds.*reconstruction/i)
  assert.match(data.scene.route, /compresses/)
})

test('all brief anchors, research leads and reviewed evidence resolve', () => {
  for (const [key, claim] of Object.entries(data.claims)) {
    assert.ok(claim.briefLine >= 279 && brief[claim.briefLine-1]?.trim(), key)
    assert.ok(claim.proposition.trim() && claim.check.trim(), key)
    assert.ok(['observation', 'disputed', 'interpretation'].includes(claim.kind))
    for (const lead of claim.leads) assert.ok(Object.hasOwn(data.sources, lead), key)
    if (claim.status === 'unverified') {
      assert.equal(claim.evidence.length, 0)
      continue
    }
    assert.equal(claim.status, claim.kind === 'observation' ? 'verified' : 'attributed')
    assert.ok(claim.wording?.trim() && claim.evidence.length, key)
    for (const ref of claim.evidence) {
      const source = data.sources[ref.source]
      assert.equal(source.access, 'read')
      assert.notEqual(source.kind, 'discovery')
      assert.equal(new URL(source.url).protocol, 'https:')
      assert.ok(ref.locator.trim() && ref.support.trim())
    }
  }
})

test('cards withhold every unresolved statement and its candidate links', () => {
  for (const [id, card] of Object.entries(data.cards)) {
    const content = cardContent(id)
    assert.ok(card.guess.trim() && card.claims.length)
    assert.equal(new Set(card.claims).size, card.claims.length)
    for (const key of card.claims) {
      const claim = data.claims[key]
      assert.ok(claim, key)
      assert.equal(content.pending.includes(key), claim.status === 'unverified')
      assert.equal(content.sources.some(s => s.claim === key), claim.status !== 'unverified')
    }
    assert.equal(content.known.length + content.interpretations.length + content.pending.length, card.claims.length)
  }
})

test('synthetic review keeps disputed uses separate and rejects incomplete citations', () => {
  const review = structuredClone(data)
  review.sources.fixture = { title: 'Test only', access: 'read', kind: 'specialist', url: 'https://example.org/' }
  for (const [key, status] of [['bath.pool', 'verified'], ['bath.purpose', 'attributed']]) {
    review.claims[key] = { ...review.claims[key], status, wording: key,
      evidence: [{source: 'fixture', locator: 'Test section', support: 'Test summary'}] }
  }
  const result = cardContent('bath', review)
  assert.ok(result.known.includes('bath.pool'))
  assert.ok(result.interpretations.includes('bath.purpose'))
  assert.ok(!result.known.includes('bath.purpose'))
  review.claims['bath.pool'].evidence[0].locator = ''
  assert.ok(cardContent('bath', review).pending.includes('bath.pool'))
  review.sources.fixture.access = 'blocked'
  assert.ok(cardContent('bath', review).pending.includes('bath.purpose'))
})

test('historical scope survives conversion to visitor text', () => {
  for (const key of Object.keys(data.cards)) {
    const card = cardContent(key)
    assert.ok(card.known.length && card.sources.length, key)
    for (const ref of card.sources) {
      assert.ok(ref.url && ref.title && ref.locator)
    }
  }
  const well = cardContent('well')
  assert.ok(well.pending.includes('well.density'))
  assert.doesNotMatch(well.known.join(' '), /700|three houses/)
  assert.match(well.interpretations.join(' '), /estimated.*700/)
  assert.ok(cardContent('foundation').pending.includes('hall.grain'))
  assert.doesNotMatch(cardContent('bath').known.join(' '), /ritual|purification/i)
  assert.match(cardContent('bath').interpretations.join(' '), /uncertain/)
})
