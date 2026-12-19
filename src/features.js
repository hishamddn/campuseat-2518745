// Pure function: no React, no Firebase. Easy to test with fake timers.
export function formatCountdown(endMillis, nowMillis = Date.now()) {
  if (!Number.isFinite(endMillis)) {
    return { text: 'Invalid end time', isEnded: false }
  }
  const diff = endMillis - nowMillis
  if (diff <= 0) {
    return { text: 'Deal ended', isEnded: true }
  }

  const hours = String(Math.floor(diff / (1000 * 60 * 60))).padStart(2, '0')
  const minutes = String(Math.floor((diff / 1000 / 60) % 60)).padStart(2, '0')
  const seconds = String(Math.floor((diff / 1000) % 60)).padStart(2, '0')

  return { text: `${hours}:${minutes}:${seconds}`, isEnded: false }
}