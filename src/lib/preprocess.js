// 전처리 엔진 (PRD 3.4 미션 간 의존성 규칙)
//
// 핵심 원칙: "처리 결과"가 아니라 "처리 선택"을 저장한다.
//   정리된 데이터 = applyPreprocess(원본, 처리 선택 목록)
// 같은 원본 + 같은 선택이면 언제 다시 계산해도 같은 결과가 나온다.
//
// 처리 선택 하나의 모양 (탐험 일지 파일 PRD 7.4와 같음):
//   { issue: 'missing' | 'outlier' | 'duplicate', column?: '양 점수', action: 'median', reason: '...' }

import { mean as ssMean, median as ssMedian } from 'simple-statistics'

export const ACTIONS = {
  duplicate: ['drop', 'keep'],
  outlier: ['drop', 'mean', 'median', 'keep'],
  missing: ['drop', 'mean', 'median', 'keep'],
}

export const ACTION_LABELS = {
  drop: '삭제',
  mean: '평균 대체',
  median: '중앙값 대체',
  keep: '유지',
}

const DATA_COLUMNS = (meta) => meta.columns.map((c) => c.name)
const rowKey = (row, cols) => JSON.stringify(cols.map((c) => row[c]))
const round2 = (x) => Math.round(x * 100) / 100

/**
 * 원본 데이터에서 미션 2의 문제를 찾는다.
 * rows 번호는 원본 기준(0부터)이라 화면에서 문제 셀을 하이라이트할 때 그대로 쓴다.
 * 순서: 중복 → 이상치 → 결측치 (처리도 이 순서로 적용된다)
 */
export function detectIssues(rows, meta) {
  const cols = DATA_COLUMNS(meta)
  const issues = []

  const seen = new Set()
  const dupRows = []
  rows.forEach((row, i) => {
    const key = rowKey(row, cols)
    if (seen.has(key)) dupRows.push(i)
    else seen.add(key)
  })
  if (dupRows.length) issues.push({ issue: 'duplicate', rows: dupRows })

  for (const col of meta.columns) {
    if (col.type !== 'number' || col.min === undefined) continue
    const bad = []
    rows.forEach((row, i) => {
      const v = row[col.name]
      if (v !== null && (v < col.min || v > col.max)) bad.push(i)
    })
    if (bad.length) issues.push({ issue: 'outlier', column: col.name, rows: bad, values: bad.map((i) => rows[i][col.name]) })
  }

  for (const name of cols) {
    const empty = []
    rows.forEach((row, i) => {
      if (row[name] === null) empty.push(i)
    })
    if (empty.length) issues.push({ issue: 'missing', column: name, rows: empty })
  }

  return issues
}

/** 화면·보고서에 쓰는 문제 이름 */
export function issueLabel(issue) {
  if (issue.issue === 'duplicate') return `중복 행 ${issue.rows.length}개`
  if (issue.issue === 'outlier') return `이상치: ${issue.column} (${issue.values.join(', ')})`
  return `결측치: ${issue.column} ${issue.rows.length}칸`
}

const sameTarget =(a, b) => a.issue === b.issue && (a.column ?? null) === (b.column ?? null)

/** 문제 하나에 대해 학생이 고른 처리 선택을 찾는다 (없으면 undefined) */
export function findChoice(choices, issue) {
  return choices.find((c) => sameTarget(c, issue))
}

/** 미션 2 완료 조건: 모든 문제에 처리 방법과 이유 1문장이 있어야 한다 */
export function unresolvedIssues(issues, choices) {
  return issues.filter((issue) => {
    const c = findChoice(choices, issue)
    return !c || !ACTIONS[issue.issue].includes(c.action) || !c.reason?.trim()
  })
}

/** 대체값 계산: 그 시점에 비어 있지 않은 값 전체로 평균·중앙값을 구한다 */
function fillValue(rows, column, action) {
  const values = rows.map((r) => r[column]).filter((v) => v !== null)
  if (!values.length) return null
  return round2(action === 'mean' ? ssMean(values) : ssMedian(values))
}

/**
 * 원본에 처리 선택을 차례로 적용해 정리된 데이터를 만든다.
 * - 원본 rows는 바꾸지 않는다.
 * - 결과의 각 행에는 원본 행 번호 _row가 붙는다.
 * - 선택이 없는 문제는 '유지'로 본다.
 * - 평균·중앙값은 그 시점의 값으로 계산한다. 이상치를 처리할 때는 이상치 자신도
 *   평균에 들어가므로, 맛 점수 55를 '평균 대체'하면 평균이 끌려 올라간 값으로 채워진다
 *   (미션 2 힌트 → 미션 3 "평균 vs 중앙값"과 연결되는 장치).
 *
 * @returns {{ rows: object[], log: { issue, column?, action, affected, fill? }[] }}
 */
export function applyPreprocess(rows, meta, choices = []) {
  const issues = detectIssues(rows, meta)
  let current = rows.map((r, i) => ({ ...r, _row: i }))
  const log = []

  for (const issue of issues) {
    const action = findChoice(choices, issue)?.action ?? 'keep'
    const targets = new Set(issue.rows)
    const entry = { issue: issue.issue, column: issue.column, action, affected: issue.rows.length }

    if (action === 'drop') {
      current = current.filter((r) => !targets.has(r._row))
    } else if (action === 'mean' || action === 'median') {
      const fill = fillValue(current, issue.column, action)
      entry.fill = fill
      current = current.map((r) => (targets.has(r._row) ? { ...r, [issue.column]: fill } : r))
    }
    log.push(entry)
  }

  return { rows: current, log }
}
