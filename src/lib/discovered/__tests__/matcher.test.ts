import { describe, expect, it } from 'vitest'
import { isCuratedDuplicate, nameTokens } from '../catalog'

const curated = [
  { slug: 'prime-ministers-employment-generation-programme', name: "Prime Minister's Employment Generation Programme" },
  { slug: 'pm-svanidhi', name: 'PM SVANidhi' },
  { slug: 'cmegp-maharashtra', name: 'Chief Minister Employment Generation Programme (CMEGP), Maharashtra' },
]

describe('isCuratedDuplicate', () => {
  it('matches the same scheme under a slightly different title', () => {
    expect(isCuratedDuplicate(
      { scheme_name: 'Prime Minister Employment Generation Programme (PMEGP)', scheme_short_title: 'PMEGP' },
      curated,
    )).toBe(true)
  })

  it('does not match a different scheme with shared generic words', () => {
    expect(isCuratedDuplicate(
      { scheme_name: 'Mukhyamantri Gram Parivahan Yojana', scheme_short_title: 'MGPY' },
      curated,
    )).toBe(false)
  })

  it('matches on the short title acronym', () => {
    expect(isCuratedDuplicate(
      { scheme_name: 'Street Vendors Atmanirbhar Nidhi', scheme_short_title: 'PM SVANidhi' },
      curated,
    )).toBe(true)
  })

  it('never matches an empty candidate', () => {
    expect(isCuratedDuplicate({ scheme_name: null, scheme_short_title: null }, curated)).toBe(false)
    expect(isCuratedDuplicate({ scheme_name: 'X', scheme_short_title: null }, curated)).toBe(false)
  })
})

describe('nameTokens', () => {
  it('stems plurals and drops stop words', () => {
    expect([...nameTokens("Prime Minister's Employment Generation Programme")].sort()).toEqual([
      'employment', 'generation', 'minister', 'prime',
    ])
  })
})
