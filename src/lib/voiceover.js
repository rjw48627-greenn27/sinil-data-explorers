// 시작 화면 미션 도우미 인사 — 음성(public/audio/guide-intro.*)과 타이핑 글자를 맞추는 시간표
// 각 문장이 소리 나는 구간(초)은 음성 파일의 음량을 재서 정했다. 음성을 바꾸면 이 시간도 다시 맞춘다.
export const GREETING = [
  { text: '안녕! ', start: 0.0, end: 0.35 },
  { text: '나는 데이터 분석 탐정이야. ', start: 0.72, end: 2.54 },
  { text: '데이터 분석 세계에 온 것을 환영해. ', start: 3.4, end: 5.44 },
  { text: '분명히 신일카이사르님한테 많이 배우고 왔지? ', start: 6.3, end: 9.2 },
  { text: '그럼 데이터를 찾아 떠나자. ', start: 9.96, end: 11.66 },
  { text: '레츠고, 고고!', start: 12.26, end: 13.26 },
]

export const greetingText = (cues = GREETING) => cues.map((c) => c.text).join('')

export const greetingDuration = (cues = GREETING) => cues[cues.length - 1].end

// t초에 화면에 보여야 할 글자 수: 문장마다 소리 나는 구간 동안 고르게 한 글자씩
export function visibleCount(t, cues = GREETING) {
  let n = 0
  for (const c of cues) {
    if (t >= c.end) n += c.text.length
    else {
      if (t > c.start) n += Math.floor((c.text.length * (t - c.start)) / (c.end - c.start))
      break
    }
  }
  return n
}
