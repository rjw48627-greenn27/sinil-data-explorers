// 진도 규칙 자동 테스트 (PRD 3.1 게임 요소, 5.3 탐험 일지)
import { describe, expect, test } from 'vitest'
import {
  JournalError,
  completeMission,
  createProgress,
  currentMission,
  defaultNickname,
  isAnswered,
  isUnlocked,
  preprocessChangeAffectsLater,
  removeChart,
  saveChart,
  setPreprocessChoice,
  journalFileName,
  levelOf,
  parseJournal,
  recordAnswer,
  saveNote,
  startMission,
} from './progress.js'

const doneUpTo = (n) => {
  let p = createProgress('민지')
  for (let i = 0; i <= n; i++) p = completeMission(p, i)
  return p
}

describe('별명', () => {
  test('비워 두면 대원 + 4자리', () => {
    expect(defaultNickname(() => 0.4827)).toBe('대원4827')
    expect(createProgress('  ').nickname).toMatch(/^대원\d{4}$/)
  })
  test('입력한 별명은 앞뒤 공백만 지운다', () => {
    expect(createProgress(' 민지 ').nickname).toBe('민지')
  })
})

describe('미션 잠금', () => {
  test('처음엔 미션 0만 열려 있다', () => {
    const p = createProgress('민지')
    expect(isUnlocked(p, 0)).toBe(true)
    expect(isUnlocked(p, 1)).toBe(false)
    expect(currentMission(p).id).toBe(0)
  })
  test('앞 미션을 완료하면 다음이 열린다', () => {
    const p = doneUpTo(2)
    expect(isUnlocked(p, 3)).toBe(true)
    expect(isUnlocked(p, 4)).toBe(false)
    expect(currentMission(p).id).toBe(3)
  })
  test('진행 중 표시는 완료를 덮어쓰지 않는다', () => {
    const p = startMission(doneUpTo(1), 1)
    expect(p.missions['1']).toBe('done')
  })
})

describe('XP·배지·레벨 (PRD 3.1)', () => {
  test('미션 완료 100XP + 배지, 다시 완료해도 중복 없음', () => {
    let p = completeMission(createProgress('민지'), 0)
    expect(p.xp).toBe(100)
    expect(p.badges).toEqual(['입단'])
    p = completeMission(p, 0)
    expect(p.xp).toBe(100)
    expect(p.badges).toEqual(['입단'])
  })

  test('확인 질문: 첫 시도 정답만 10XP', () => {
    let p = createProgress('민지')
    p = recordAnswer(p, '1-q1', 'correct')
    expect(p.xp).toBe(10)
    p = recordAnswer(p, '1-q1', 'correct') // 같은 문항 다시
    expect(p.xp).toBe(10)

    p = recordAnswer(p, '1-q2', 'wrong')
    p = recordAnswer(p, '1-q2', 'correct') // 다시 풀어 맞힘
    expect(p.xp).toBe(10)
    expect(p.answered['1-q2']).toBe('retry')

    p = recordAnswer(p, '1-q3', 'revealed') // 힌트 ③으로 정답 봄
    p = recordAnswer(p, '1-q3', 'correct')
    expect(p.xp).toBe(10)
  })

  test('해석 기록은 미션마다 처음 한 번 20XP', () => {
    let p = saveNote(createProgress('민지'), 3, '맛 점수가 가장 중요해요')
    expect(p.xp).toBe(20)
    p = saveNote(p, 3, '고쳐 씀')
    expect(p.xp).toBe(20)
    expect(p.notes['3']).toBe('고쳐 씀')
  })

  test('레벨: 0 신입, 250 정찰, 500 분석, 미션 6 완료 탐험 대장', () => {
    const p = createProgress('민지')
    expect(levelOf(p)).toBe('신입 대원')
    expect(levelOf({ ...p, xp: 250 })).toBe('정찰 대원')
    expect(levelOf({ ...p, xp: 520 })).toBe('분석 대원')
    expect(levelOf(doneUpTo(6))).toBe('탐험 대장')
  })
})

describe('미션 기록과 미션 간 의존성 (PRD 3.4)', () => {
  const choice = (action) => ({ issue: 'missing', column: '양 점수', action, reason: '이유' })

  test('처리 선택 저장: 같은 문제는 덮어쓴다', () => {
    let p = setPreprocessChoice(createProgress('민지'), choice('mean'))
    p = setPreprocessChoice(p, choice('median'))
    expect(p.preprocess).toEqual([choice('median')])
  })

  test('미션 3 이후를 하기 전에는 처리를 바꿔도 표시 없음', () => {
    let p = setPreprocessChoice(doneUpTo(1), choice('mean'))
    expect(preprocessChangeAffectsLater(p, choice('median'))).toBe(false)
    p = setPreprocessChoice(p, choice('median'))
    expect(p.staleNotes).toEqual([])
  })

  test('미션 3 해석을 쓴 뒤 처리 방법을 바꾸면 확인 창 + 다시 확인 표시, 해석은 유지', () => {
    let p = setPreprocessChoice(doneUpTo(2), choice('mean'))
    p = saveNote(p, 3, '맛이 중요')
    expect(preprocessChangeAffectsLater(p, choice('mean'))).toBe(false) // 같은 방법
    expect(preprocessChangeAffectsLater(p, { ...choice('mean'), reason: '고친 이유' })).toBe(false) // 이유만 바꿈
    expect(preprocessChangeAffectsLater(p, choice('drop'))).toBe(true)
    p = setPreprocessChoice(p, choice('drop'))
    expect(p.staleNotes).toEqual(['3'])
    expect(p.notes['3']).toBe('맛이 중요')
    p = saveNote(p, 3, '다시 확인함')
    expect(p.staleNotes).toEqual([])
  })

  test('차트 저장: 같은 설정은 갱신, 첫 해석만 XP, 미션 4 해석 목록 유지', () => {
    let p = createProgress('민지')
    p = saveChart(p, { type: 'bar', x: '메뉴 종류', y: '만족도', note: '특식이 높다' })
    expect(p.xp).toBe(20)
    p = saveChart(p, { type: 'bar', x: '메뉴 종류', y: '만족도', note: '특식이 가장 높다' })
    p = saveChart(p, { type: 'line', x: '날짜', y: '만족도', note: '3주차에 오른다' })
    expect(p.charts).toHaveLength(2)
    expect(p.notes['4']).toEqual(['특식이 가장 높다', '3주차에 오른다'])
    expect(p.xp).toBe(20)
    p = removeChart(p, 0)
    expect(p.notes['4']).toEqual(['3주차에 오른다'])
  })

  test('확인 질문 완료 여부', () => {
    let p = recordAnswer(createProgress('민지'), 'q', 'wrong')
    expect(isAnswered(p, 'q')).toBe(false)
    p = recordAnswer(p, 'q', 'correct')
    expect(isAnswered(p, 'q')).toBe(true)
  })
})

describe('탐험 일지 파일 (PRD 5.3)', () => {
  test('파일 이름: 탐험일지_별명_날짜.json (한국 시간)', () => {
    const p = createProgress('민지')
    expect(journalFileName(p, new Date('2026-03-05T16:30:00Z'))).toBe('탐험일지_민지_2026-03-06.json')
    expect(journalFileName({ ...p, nickname: 'a/b c' }, new Date('2026-03-05T01:00:00Z'))).toBe('탐험일지_a_b_c_2026-03-05.json')
  })

  test('저장한 일지를 그대로 불러온다', () => {
    const p = recordAnswer(doneUpTo(3), '1-q1', 'correct')
    expect(parseJournal(JSON.stringify(p))).toEqual(p)
  })

  test('형식이 아닌 파일은 학생용 안내 문장으로 거절', () => {
    expect(() => parseJournal('안녕')).toThrow(JournalError)
    expect(() => parseJournal('{"a":1}')).toThrow('탐험 일지 파일이 아니에요')
    const p = createProgress('민지')
    expect(() => parseJournal(JSON.stringify({ ...p, version: 99 }))).toThrow('더 새로운 버전')
    expect(() => parseJournal(JSON.stringify({ ...p, datasetId: 'cafe' }))).toThrow('다른 데이터')
  })

  test('모르는 칸은 버리고, 빠지거나 형식이 틀린 칸은 기본값으로', () => {
    const p = createProgress('민지')
    const { badges: _drop, ...noBadges } = p
    const loaded = parseJournal(JSON.stringify({ ...noBadges, 학번: '20501', xp: '많이' }))
    expect(loaded.학번).toBeUndefined()
    expect(loaded.badges).toEqual([])
    expect(loaded.xp).toBe(0)
  })
})
