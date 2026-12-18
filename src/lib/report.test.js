import { describe, expect, it } from 'vitest'
import { certificateFacts, kstDate, verificationCode } from './certificate.js'
import { loadDataset } from './dataset.js'
import { detectIssues } from './preprocess.js'
import { completeMission, createProgress, markReportSaved, parseJournal, setConclusion } from './progress.js'
import { buildReport, chunk, reportFileName } from './report.js'

const { rows, meta } = loadDataset('lunch-2026')

function finishedProgress() {
  let p = createProgress('별빛')
  p.question = '급식 만족도에 가장 큰 영향을 주는 것은?'
  p.preprocess = detectIssues(rows, meta).map((i) => ({ issue: i.issue, ...(i.column ? { column: i.column } : {}), action: i.issue === 'duplicate' ? 'drop' : 'median', reason: '이유' }))
  p.notes = { 3: '맛 점수와 상관이 가장 컸다', 5: '평균 0.4점 차이' }
  p.charts = [
    { type: 'bar', x: '메뉴 종류', y: '만족도', note: '특식이 가장 높다' },
    { type: 'line', x: '날짜', y: '만족도', note: '셋째 주에 올랐다' },
    { type: 'histogram', x: '맛 점수', y: null, note: '' },
  ]
  p.model = { target: '만족도', features: ['맛 점수', '양 점수', '온도 점수'], seed: 42 }
  return p
}

describe('보고서 내용 모으기', () => {
  it('미션 1~5 기록을 모으고 결과는 다시 계산한다', () => {
    const r = buildReport(finishedProgress(), rows, meta)
    expect(r.question).toContain('급식 만족도')
    expect(r.preprocess).toHaveLength(7)
    expect(r.preprocess[0]).toMatchObject({ action: '삭제', reason: '이유', result: '4행 삭제' })
    expect(r.cleanCount).toBe(200)
    expect(r.correlations[0].column).toBe('맛 점수')
    expect(r.model.top).toBe('맛 점수')
    expect(r.model.mae).toBeGreaterThan(0.3)
    expect(r.charts).toHaveLength(3)
  })

  it('아직 하지 않은 부분은 비어 있어도 멈추지 않는다', () => {
    const r = buildReport(createProgress('새내기'), rows, meta)
    expect(r.question).toBeNull()
    expect(r.model).toBeNull()
    expect(r.preprocess.every((x) => x.action === '-')).toBe(true)
  })

  it('보고서에 힌트 사용 수는 없다 (PRD 3.2)', () => {
    const p = { ...finishedProgress(), hintsUsed: 9 }
    expect(JSON.stringify(buildReport(p, rows, meta).preprocess)).not.toContain('힌트')
    expect(buildReport(p, rows, meta)).not.toHaveProperty('hintsUsed')
  })

  it('차트는 쪽마다 2개씩', () => {
    expect(chunk([1, 2, 3], 2)).toEqual([[1, 2], [3]])
    expect(chunk([], 2)).toEqual([])
  })

  it('파일 이름: 학번·이름이 있으면 쓰고, 없으면 별명', () => {
    expect(reportFileName({ studentId: '20315', studentName: '김신일', nickname: '별빛' })).toBe('탐험보고서_20315_김신일.pdf')
    expect(reportFileName({ studentId: '', studentName: '', nickname: '별 빛' })).toBe('탐험보고서_별_빛.pdf')
  })
})

describe('미션 6 기록', () => {
  it('결론은 처음 쓸 때만 XP, 보고서 저장 시각은 처음 것만', () => {
    let p = createProgress('a')
    p = setConclusion(p, { conclusion: '결론', limitation: '한계' })
    expect(p.xp).toBe(20)
    p = setConclusion(p, { conclusion: '고친 결론', limitation: '한계' })
    expect(p.xp).toBe(20)
    p = markReportSaved(p, new Date('2026-04-01T01:00:00Z'))
    p = markReportSaved(p, new Date('2026-04-02T01:00:00Z'))
    expect(p.reportSavedAt).toBe('2026-04-01T01:00:00.000Z')
  })

  it('예전 탐험 일지(새 칸 없음)도 기본값으로 불러온다', () => {
    const old = { ...createProgress('옛날') }
    delete old.limitation
    delete old.reportSavedAt
    delete old.completedAt
    const p = parseJournal(JSON.stringify(old))
    expect(p.limitation).toBe('')
    expect(p.reportSavedAt).toBeNull()
    expect(p.completedAt).toEqual({})
  })
})

describe('인증서 확인 코드', () => {
  const p = completeMission({ ...createProgress('별빛'), xp: 700, hintsUsed: 3 }, 6, new Date('2026-04-01T15:30:00Z'))

  it('완료 날짜는 한국 시간 기준', () => {
    expect(kstDate('2026-04-01T15:30:00Z')).toBe('2026-04-02')
    expect(certificateFacts(p).date).toBe('2026-04-02')
  })

  it('같은 값이면 같은 코드, 값이 바뀌면 다른 코드', () => {
    const facts = certificateFacts(p)
    const code = verificationCode(facts)
    expect(code).toMatch(/^[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/)
    expect(verificationCode({ ...facts })).toBe(code)
    expect(verificationCode({ ...facts, xp: 710 })).not.toBe(code)
    expect(verificationCode({ ...facts, hintsUsed: 0 })).not.toBe(code)
    expect(verificationCode({ ...facts, nickname: '별빛2' })).not.toBe(code)
  })
})
