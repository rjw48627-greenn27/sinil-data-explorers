// 계산 엔진 자동 테스트 — 실행: npm test
// 데이터 생성 스크립트의 설정을 바꾼 뒤에도 이 테스트가 통과해야 미션이 의도대로 동작한다.
import { describe, expect, test } from 'vitest'
import { makeLunchRows } from '../../scripts/make-lunch-data.js'
import { loadDataset, numericColumns } from './dataset.js'
import { trainRegression, trainTestSplit } from './ml.js'
import { ACTIONS, applyPreprocess, detectIssues, unresolvedIssues } from './preprocess.js'
import { createRandom } from './random.js'
import { correlation, correlationRanking, groupMeans, summarize } from './stats.js'

const { meta, rows } = loadDataset('lunch-2026')
const issues = detectIssues(rows, meta)
const FEATURES = ['맛 점수', '양 점수', '온도 점수']

/** 모든 문제에 대한 처리 선택 조합을 만든다 */
function allChoiceSets(allowed) {
  let sets = [[]]
  for (const issue of issues) {
    const actions = allowed(issue)
    sets = sets.flatMap((set) => actions.map((action) => [...set, { issue: issue.issue, column: issue.column, action, reason: '테스트' }]))
  }
  return sets
}
// 이상치는 '유지'만 빼고 모든 방법, 나머지는 모든 방법 (2 × 3⁴ × 4² = 2,592가지)
const SENSIBLE = allChoiceSets((i) => (i.issue === 'outlier' ? ['drop', 'mean', 'median'] : ACTIONS[i.issue]))

describe('시드 고정 난수', () => {
  test('같은 seed면 같은 수열', () => {
    const a = createRandom(7)
    const b = createRandom(7)
    expect([a(), a(), a()]).toEqual([b(), b(), b()])
  })

  test('CSV 파일이 생성 스크립트 결과와 같다 (스크립트를 바꾸고 make-data를 안 돌린 경우 잡기)', () => {
    const fresh = makeLunchRows().map((r) => ({ ...r, 학년: String(r.학년) }))
    expect(rows).toEqual(fresh)
  })
})

describe('급식 데이터와 문제 찾기 (PRD 4.2)', () => {
  test('204행 = 정상 200행 + 중복 4행, 8개 열', () => {
    expect(rows).toHaveLength(204)
    expect(Object.keys(rows[0])).toHaveLength(8)
  })

  test('의도한 문제가 모두 발견된다', () => {
    const find = (issue, column) => issues.find((i) => i.issue === issue && i.column === column)
    expect(issues.find((i) => i.issue === 'duplicate').rows).toHaveLength(4)
    expect(find('outlier', '맛 점수').values).toEqual([55])
    expect(find('outlier', '만족도').values).toEqual([0])
    expect(find('outlier', '양 점수').values).toEqual([44])
    expect(find('outlier', '온도 점수').values).toEqual([0])
    expect(find('missing', '양 점수').rows).toHaveLength(5)
    expect(find('missing', '온도 점수').rows).toHaveLength(3)
    expect(issues).toHaveLength(7)
  })
})

describe('전처리 엔진 (PRD 3.4)', () => {
  test('원본은 바뀌지 않고, 같은 선택이면 같은 결과', () => {
    const before = JSON.stringify(rows)
    const a = applyPreprocess(rows, meta, SENSIBLE[100])
    const b = applyPreprocess(rows, meta, SENSIBLE[100])
    expect(JSON.stringify(rows)).toBe(before)
    expect(a).toEqual(b)
  })

  test('선택이 없으면 모두 유지', () => {
    const { rows: out } = applyPreprocess(rows, meta, [])
    expect(out).toHaveLength(204)
  })

  test('중복 삭제 → 200행', () => {
    const { rows: out } = applyPreprocess(rows, meta, [{ issue: 'duplicate', action: 'drop' }])
    expect(out).toHaveLength(200)
  })

  test('이상치 55를 평균으로 채우면 중앙값보다 큰 값으로 채워진다 (평균이 끌려 올라감)', () => {
    const fill = (action) =>
      applyPreprocess(rows, meta, [{ issue: 'outlier', column: '맛 점수', action }]).log.find(
        (l) => l.issue === 'outlier' && l.column === '맛 점수',
      ).fill
    expect(fill('mean')).toBeGreaterThan(fill('median') + 0.15)
  })

  test('결측치를 채우면 빈칸이 사라진다', () => {
    const { rows: out } = applyPreprocess(rows, meta, [{ issue: 'missing', column: '양 점수', action: 'median' }])
    expect(out.every((r) => r['양 점수'] !== null)).toBe(true)
  })

  test('미션 2 완료 조건: 방법과 이유가 모두 있어야 한다', () => {
    expect(unresolvedIssues(issues, [])).toHaveLength(7)
    expect(unresolvedIssues(issues, SENSIBLE[0])).toHaveLength(0)
    const noReason = SENSIBLE[0].map((c, i) => (i === 0 ? { ...c, reason: ' ' } : c))
    expect(unresolvedIssues(issues, noReason)).toHaveLength(1)
  })
})

describe('통계 모듈', () => {
  test('빈칸은 빼고 계산하고 몇 개 뺐는지 알려 준다', () => {
    const s = summarize(rows, '양 점수')
    expect(s.missing).toBe(5)
    expect(s.count).toBe(199)
  })
})

describe(`심어 둔 패턴이 처리 방법 ${SENSIBLE.length}가지 모두에서 나타난다 (PRD 4.2)`, () => {
  const results = SENSIBLE.map((choices) => {
    const clean = applyPreprocess(rows, meta, choices).rows
    return { choices, clean }
  })

  test('만족도와 상관이 가장 큰 것은 맛 점수', () => {
    for (const { clean } of results) {
      const rank = correlationRanking(clean, '만족도', numericColumns(meta))
      expect(rank[0].column).toBe('맛 점수')
    }
  })

  test('국물류는 온도 점수가 만족도에 특히 큰 영향', () => {
    for (const { clean } of results) {
      const r = (menu) => correlation(clean.filter((x) => x['메뉴 종류'] === menu), '온도 점수', '만족도')
      const others = ['밥·반찬류', '면류', '특식'].map(r)
      expect(r('국물류')).toBeGreaterThan(Math.max(...others) + 0.2)
    }
  })

  test('특식 날의 만족도가 가장 높다', () => {
    for (const { clean } of results) {
      const g = groupMeans(clean, '메뉴 종류', '만족도').sort((a, b) => b.mean - a.mean)
      expect(g[0].group).toBe('특식')
      expect(g[0].mean - g[1].mean).toBeGreaterThan(0.3)
    }
  })

  test('특식 주간(3주차)에 날짜별 평균 만족도가 오른다', () => {
    for (const { clean } of results) {
      const daily = groupMeans(
        clean.map((r) => ({ ...r, 날짜: r.응답일시.slice(0, 10) })),
        '날짜',
        '만족도',
      )
      const week3 = daily.filter((d) => d.group >= '2026-03-16' && d.group <= '2026-03-20')
      const rest = daily.filter((d) => !week3.includes(d))
      const avg = (xs) => xs.reduce((s, d) => s + d.mean, 0) / xs.length
      expect(avg(week3) - avg(rest)).toBeGreaterThan(0.25)
    }
  })

  test('학년별 차이는 작다', () => {
    for (const { clean } of results) {
      const means = groupMeans(clean, '학년', '만족도').map((g) => g.mean)
      expect(Math.max(...means) - Math.min(...means)).toBeLessThan(0.3)
    }
  })

  test('맛·양·온도로 만족도를 예측하면 MAE 약 0.3~0.5점', () => {
    const maes = results.map(({ clean }) => trainRegression(clean, { target: '만족도', features: FEATURES }).mae)
    for (const mae of maes) {
      expect(mae).toBeGreaterThanOrEqual(0.3)
      expect(mae).toBeLessThanOrEqual(0.5)
    }
  })
})

describe('회귀 모델 (PRD 3.4-4)', () => {
  const clean = applyPreprocess(rows, meta, SENSIBLE[0]).rows

  test('같은 데이터·같은 seed면 같은 분할과 같은 결과', () => {
    expect(trainTestSplit(clean).test.map((r) => r._row)).toEqual(trainTestSplit(clean).test.map((r) => r._row))
    const a = trainRegression(clean, { target: '만족도', features: FEATURES })
    const b = trainRegression(clean, { target: '만족도', features: FEATURES })
    expect(a.mae).toBe(b.mae)
    expect(a.coefficients).toEqual(b.coefficients)
  })

  test('맛 점수 계수가 가장 크고, 새 값을 넣으면 1~5 근처로 예측한다', () => {
    const m = trainRegression(clean, { target: '만족도', features: FEATURES })
    expect(m.coefficients['맛 점수']).toBeGreaterThan(m.coefficients['양 점수'])
    expect(m.coefficients['맛 점수']).toBeGreaterThan(m.coefficients['온도 점수'])
    const p = m.predict({ '맛 점수': 5, '양 점수': 4, '온도 점수': 4 })
    expect(p).toBeGreaterThan(3.5)
    expect(p).toBeLessThan(5.5)
  })

  test('결측치를 유지하면 빈칸 있는 행을 빼고 학습하고 그 수를 알려 준다', () => {
    const kept = applyPreprocess(rows, meta, [{ issue: 'duplicate', action: 'drop' }]).rows
    const m = trainRegression(kept, { target: '만족도', features: FEATURES })
    expect(m.droppedRows).toBe(8)
  })

  test('이상치를 유지하면 맛 점수의 영향이 묻히고 오차가 커진다 (학습 거리)', () => {
    const keepOutliers = issues.map((i) => ({
      issue: i.issue,
      column: i.column,
      action: i.issue === 'duplicate' ? 'drop' : i.issue === 'outlier' ? 'keep' : 'median',
    }))
    const kept = applyPreprocess(rows, meta, keepOutliers).rows
    const good = trainRegression(clean, { target: '만족도', features: FEATURES })
    const bad = trainRegression(kept, { target: '만족도', features: FEATURES })
    expect(bad.mae).toBeGreaterThan(good.mae + 0.15)
    expect(bad.coefficients['맛 점수']).toBeLessThan(good.coefficients['맛 점수'] / 2)
  })
})
