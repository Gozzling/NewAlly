import { describe, it, expect } from 'vitest'
import { filterSearchSuggestions, getSearchCorpus, invalidateSearchCorpus } from './searchSuggestions'
import { performance } from 'perf_hooks'

describe('searchSuggestions performance benchmark', () => {
  it('measures filterSearchSuggestions performance', () => {
    invalidateSearchCorpus()
    const corpus = getSearchCorpus()
    console.log(`Corpus size: ${corpus.length}`)

    const queries = ['ashe', 'blood', 'sword', 'rebel', 'tier 1', 'vanguard', 'ezreal', 'deathblade']
    const iterations = 1000

    const start = performance.now()
    for (let i = 0; i < iterations; i++) {
      for (const query of queries) {
        filterSearchSuggestions(query, 'all')
      }
    }
    const end = performance.now()

    const totalTime = end - start
    const timePerQuery = totalTime / (iterations * queries.length)

    console.log(`Total time for ${iterations * queries.length} queries: ${totalTime.toFixed(2)}ms`)
    console.log(`Average time per query: ${timePerQuery.toFixed(4)}ms`)

    expect(totalTime).toBeLessThan(5000) // Sanity check
  })
})
