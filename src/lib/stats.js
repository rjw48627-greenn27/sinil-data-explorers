// 미션 3 통계 계산: 통계 카드, 그룹별 비교, 상관 순위
// 빈칸(null)은 계산에서 빼고, 몇 개를 뺐는지 함께 알려 준다.
import {
  max as ssMax,
  mean as ssMean,
  median as ssMedian,
  min as ssMin,
  sampleCorrelation,
  sampleStandardDeviation,
} from 'simple-statistics'

const round = (x, d = 2) => (x === null || Number.isNaN(x) ? null : Math.round(x * 10 ** d) / 10 ** d)
const values = (rows, col) => rows.map((r) => r[col]).filter((v) => v !== null && v !== undefined)

/** 통계 카드: 개수·평균·중앙값·최솟값·최댓값·표준편차 */
export function summarize(rows, column) {
  const v = values(rows, column)
  if (!v.length) return { count: 0, missing: rows.length, mean: null, median: null, min: null, max: null, std: null }
  return {
    count: v.length,
    missing: rows.length - v.length,
    mean: round(ssMean(v)),
    median: round(ssMedian(v)),
    min: ssMin(v),
    max: ssMax(v),
    std: v.length > 1 ? round(sampleStandardDeviation(v)) : 0,
  }
}

/** 그룹별 평균 비교: [{ group, count, mean }] (그룹 이름 순) */
export function groupMeans(rows, groupColumn, valueColumn) {
  const groups = new Map()
  for (const r of rows) {
    const g = r[groupColumn]
    const v = r[valueColumn]
    if (g === null || v === null) continue
    if (!groups.has(g)) groups.set(g, [])
    groups.get(g).push(v)
  }
  return [...groups.entries()]
    .map(([group, v]) => ({ group, count: v.length, mean: round(ssMean(v)) }))
    .sort((a, b) => String(a.group).localeCompare(String(b.group), 'ko'))
}

/** 두 열의 상관계수 (둘 다 값이 있는 행만 사용) */
export function correlation(rows, xCol, yCol) {
  const pairs = rows.filter((r) => r[xCol] !== null && r[yCol] !== null)
  if (pairs.length < 3) return null
  const xs = pairs.map((r) => r[xCol])
  const ys = pairs.map((r) => r[yCol])
  return round(sampleCorrelation(xs, ys), 3)
}

/** 목표 열과의 상관 순위: 절댓값이 큰 순서 */
export function correlationRanking(rows, target, columns) {
  return columns
    .filter((c) => c !== target)
    .map((column) => ({ column, r: correlation(rows, column, target) }))
    .filter((x) => x.r !== null)
    .sort((a, b) => Math.abs(b.r) - Math.abs(a.r))
}

/** 상관계수를 말로 풀어 준다 (입문용 기준) */
export function describeCorrelation(r) {
  if (r === null) return '계산할 수 없어요'
  const a = Math.abs(r)
  const dir = r > 0 ? '양의' : '음의'
  if (a >= 0.7) return `강한 ${dir} 상관`
  if (a >= 0.4) return `뚜렷한 ${dir} 상관`
  if (a >= 0.2) return `약한 ${dir} 상관`
  return '거의 상관없음'
}
