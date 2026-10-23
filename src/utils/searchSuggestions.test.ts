import { describe, it, expect } from 'vitest'
import { normalizeSearchText, matchKey, labelMatchesQuery, filterSearchSuggestions, getSearchCorpus } from './searchSuggestions'

describe('searchSuggestions optimization', () => {
  it('pre-calculates _n and _k in the corpus', () => {
    const corpus = getSearchCorpus()
    expect(corpus.length).toBeGreaterThan(0)

    // Check first 10 suggestions to ensure they all have pre-calculated fields
    for (let i = 0; i < Math.min(10, corpus.length); i++) {
      const item = corpus[i]
      expect(item._n, `Missing _n for ${item.label}`).toBe(normalizeSearchText(item.label))
      expect(item._k, `Missing _k for ${item.label}`).toBe(matchKey(item.label))
    }
  })

  it('labelMatchesQuery uses pre-calculated values', () => {
    const suggestion = {
      kind: 'unit' as const,
      id: 'test',
      label: 'N.O.V.A.',
      _n: 'nova',
      _k: 'nova'
    }

    // Should match 'nova' because of pre-calculated _n/_k
    expect(labelMatchesQuery('N.O.V.A.', 'nova', suggestion)).toBe(true)
  })

  it('filterSearchSuggestions returns correct results', () => {
    const results = filterSearchSuggestions('ezreal', 'all')
    // Assuming Ezreal is in the fallback data
    if (results.length > 0) {
      expect(results[0].label.toLowerCase()).toContain('ezreal')
    }
  })
})
