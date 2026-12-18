import { describe, expect, it } from 'vitest'
import { GREETING, greetingDuration, greetingText, visibleCount } from './voiceover.js'

describe('voiceover', () => {
  const total = greetingText().length

  it('시작 전엔 0글자, 끝나면 전체', () => {
    expect(visibleCount(-1)).toBe(0)
    expect(visibleCount(0)).toBe(0)
    expect(visibleCount(greetingDuration())).toBe(total)
    expect(visibleCount(99)).toBe(total)
  })

  it('시간이 갈수록 글자가 줄지 않는다', () => {
    let prev = 0
    for (let t = 0; t <= 14; t += 0.05) {
      const n = visibleCount(t)
      expect(n).toBeGreaterThanOrEqual(prev)
      prev = n
    }
  })

  it('문장 사이 쉬는 동안엔 앞 문장까지만 보인다', () => {
    expect(visibleCount(3.0)).toBe(GREETING[0].text.length + GREETING[1].text.length)
  })

  it('구간이 겹치지 않고 차례대로다', () => {
    GREETING.forEach((c, i) => {
      expect(c.end).toBeGreaterThan(c.start)
      if (i) expect(c.start).toBeGreaterThanOrEqual(GREETING[i - 1].end)
    })
  })
})
