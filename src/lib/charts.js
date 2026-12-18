// 미션 4 차트 데이터 만들기 (화면과 분리된 순수 함수)
import { createRandom } from './random.js'
import { groupMeans } from './stats.js'

export const CHART_TYPES = {
  bar: { label: '막대 그래프', icon: '📊', use: '무리(범주)끼리 크기를 비교할 때' },
  line: { label: '선 그래프', icon: '📈', use: '날짜·시간에 따른 변화를 볼 때' },
  scatter: { label: '산점도', icon: '⚬', use: '두 수치가 함께 움직이는지 볼 때' },
  histogram: { label: '히스토그램', icon: '📶', use: '한 수치가 어떻게 퍼져 있는지(분포) 볼 때' },
}

/** 차트 종류별로 고를 수 있는 X·Y 열 */
export function axisOptions(type, meta) {
  const nums = meta.columns.filter((c) => c.type === 'number').map((c) => c.name)
  const cats = meta.columns.filter((c) => c.type === 'category').map((c) => c.name)
  if (type === 'bar') return { x: cats, y: nums }
  if (type === 'line') return { x: ['날짜'], y: nums }
  if (type === 'scatter') return { x: nums, y: nums }
  return { x: nums, y: [] } // histogram
}

const dateLabel = (s) => `${Number(s.slice(5, 7))}/${s.slice(8, 10)}`

/**
 * @returns {{ labels?: string[], points?: {x:number,y:number}[], values?: number[], xTitle: string, yTitle: string, note?: string }}
 */
export function buildChart(rows, { type, x, y }) {
  if (type === 'bar') {
    const g = groupMeans(rows, x, y)
    return { labels: g.map((d) => d.group), values: g.map((d) => d.mean), xTitle: x, yTitle: `${y} 평균` }
  }
  if (type === 'line') {
    const withDate = rows.map((r) => ({ ...r, 날짜: r.응답일시.slice(0, 10) }))
    const g = groupMeans(withDate, '날짜', y)
    return { labels: g.map((d) => dateLabel(d.group)), values: g.map((d) => d.mean), xTitle: '날짜', yTitle: `${y} 평균 (하루)` }
  }
  if (type === 'scatter') {
    // 1~5 정수 점수는 점이 겹치므로 살짝 흩뿌린다(지터). 시드 고정이라 매번 같은 모양.
    const random = createRandom(7)
    const jitter = () => (random() - 0.5) * 0.4
    const points = rows.filter((r) => r[x] !== null && r[y] !== null).map((r) => ({ x: r[x] + jitter(), y: r[y] + jitter() }))
    return { points, xTitle: x, yTitle: y, note: '같은 점수끼리 겹치지 않도록 점을 살짝 흩뿌렸어요.' }
  }
  // 히스토그램: 정수 점수별 개수 (평균·중앙값으로 채운 소수 값은 가장 가까운 정수로)
  const vals = rows.map((r) => r[x]).filter((v) => v !== null).map(Math.round)
  const lo = Math.min(...vals)
  const hi = Math.max(...vals)
  const labels = []
  const values = []
  for (let v = lo; v <= hi; v++) {
    labels.push(String(v))
    values.push(vals.filter((n) => n === v).length)
  }
  return { labels, values, xTitle: x, yTitle: '응답 수' }
}

export function chartTitle({ type, x, y }) {
  if (type === 'histogram') return `「${x}」의 분포`
  if (type === 'scatter') return `「${x}」와 「${y}」의 관계`
  if (type === 'line') return `날짜별 「${y}」 평균`
  return `${x}별 「${y}」 평균`
}
