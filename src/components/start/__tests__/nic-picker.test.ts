import { describe, expect, it } from 'vitest'
import { resolveNicActivity } from '../NicPicker'
import type { ActivityItem } from '@/lib/start/api'
import type { Lang, Text } from '@/lib/start/types'

const label = (en: string): Text => ({ en, hi: en, mr: en })
const item = (id: string): ActivityItem => ({ id, label: label(id), icon: null, packIds: [] })

const available = [item('it_software_services'), item('nic_62'), item('nic_05')]
const mapping = [
  { id: 'it_software_services', nic: ['6201', '6202', '6209'], sub: ['62099'], packIds: [] },
]

describe('resolveNicActivity', () => {
  it('prefers an exact sub-class over the division fallback', () => {
    expect(resolveNicActivity('62099', mapping, available)?.id).toBe('it_software_services')
  })

  it('uses a curated class when no sub-class is named', () => {
    expect(resolveNicActivity('6209', mapping, available)?.id).toBe('it_software_services')
  })

  it('falls back to the division activity for an unmapped code', () => {
    expect(resolveNicActivity('05', mapping, available)?.id).toBe('nic_05')
    expect(resolveNicActivity('62090', mapping, available)?.id).toBe('it_software_services')
  })
})
