import { describe, expect, it } from 'vitest'
import meta from '../content/datasets/lunch-2026.json'
import { axisOptions, buildChart, chartTitle } from './charts.js'
import { loadDataset } from './dataset.js'
import { applyPreprocess, detectIssues } from './preprocess.js'

const { rows: raw } = loadDataset('lunch-2026')
const choices = detectIssues(raw, meta).map((i) => ({ issue: i.issue, ...(i.column ? { column: i.column } : {}), action: i.issue === 'duplicate' ? 'drop' : 'median', reason: 't' }))
const rows = applyPreprocess(raw, meta, choices).rows

describe('차트 만들기', () => {
  it('차트 종류마다 알맞은 축만 고를 수 있다', () => {
    expect(axisOptions('bar', meta).x).toContain('메뉴 종류')
    expect(axisOptions('bar', meta).y).not.toContain('메뉴 종류')
    expect(axisOptions('line', meta).x).toEqual(['날짜'])
    expect(axisOptions('histogram', meta).y).toEqual([])
  })

  it('막대: 메뉴 종류별 평균에서 특식이 가장 높다', () => {
    const d = buildChart(rows, { type: 'bar', x: '메뉴 종류', y: '만족도' })
    const best = d.labels[d.values.indexOf(Math.max(...d.values))]
    expect(best).toBe('특식')
  })

  it('선: 학교 가는 날 20일이 날짜 순으로 나온다', () => {
    const d = buildChart(rows, { type: 'line', x: '날짜', y: '만족도' })
    expect(d.labels).toHaveLength(20)
    expect(d.labels[0]).toBe('3/02')
    expect(d.labels.at(-1)).toBe('3/27')
  })

  it('산점도: 빈칸 없는 행만, 매번 같은 모양(지터 시드 고정)', () => {
    const a = buildChart(rows, { type: 'scatter', x: '맛 점수', y: '만족도' })
    const b = buildChart(rows, { type: 'scatter', x: '맛 점수', y: '만족도' })
    expect(a.points).toEqual(b.points)
    expect(a.points).toHaveLength(rows.length)
  })

  it('히스토그램: 개수를 모두 더하면 행 수와 같다', () => {
    const d = buildChart(rows, { type: 'histogram', x: '맛 점수' })
    expect(d.values.reduce((s, v) => s + v, 0)).toBe(rows.length)
    expect(d.labels).toEqual(['1', '2', '3', '4', '5'])
  })

  it('제목', () => {
    expect(chartTitle({ type: 'line', x: '날짜', y: '만족도' })).toBe('날짜별 「만족도」 평균')
  })
})
