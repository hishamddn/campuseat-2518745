import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { formatCountdown } from '../features.js'

describe('formatCountdown (Digit 5: Daily Special)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-18T12:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('formats 2 hours 5 minutes remaining correctly', () => {
    const endMillis = Date.now() + (2 * 60 + 5) * 60 * 1000
    expect(formatCountdown(endMillis)).toEqual({
      text: '02:05:00',
      isEnded: false,
    })
  })

  it('formats under 1 minute remaining correctly', () => {
    const endMillis = Date.now() + 45 * 1000
    expect(formatCountdown(endMillis)).toEqual({
      text: '00:00:45',
      isEnded: false,
    })
  })

  it('returns Deal ended when the special has already ended', () => {
    const endMillis = Date.now() - 5000
    expect(formatCountdown(endMillis)).toEqual({
      text: 'Deal ended',
      isEnded: true,
    })
  })
})