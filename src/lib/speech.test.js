import { describe, expect, it } from 'vitest'
import { speakableText } from './speech.js'

describe('speakableText', () => {
  it('그림 문자·꺾쇠를 빼고 읽는다', () => {
    expect(speakableText('「💡 힌트」를 눌러 저를 불러 주세요!')).toBe('힌트를 눌러 저를 불러 주세요!')
  })
  it('화살표는 쉼표로', () => {
    expect(speakableText('저장 → 불러오기')).toBe('저장 , 불러오기')
  })
  it('빈 글은 빈 문자열', () => {
    expect(speakableText('  ✅  ')).toBe('')
  })
})
