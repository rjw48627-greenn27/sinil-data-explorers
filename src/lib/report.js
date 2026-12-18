// 미션 6 보고서: 미션 1~5 기록을 모아 보고서 내용을 만든다 (PRD 5.5)
// 결과 숫자는 저장하지 않고, 원본 데이터 + 학생의 선택으로 다시 계산한다 (PRD 3.4).
// 힌트 사용 횟수는 보고서에 넣지 않는다 (PRD 3.2).

import { ACTION_LABELS, detectIssues, findChoice, issueLabel, applyPreprocess } from './preprocess.js'
import { trainRegression } from './ml.js'
import { correlationRanking, describeCorrelation } from './stats.js'

const TARGET = '만족도'

function fillText(log) {
  if (log.action === 'drop') return `${log.affected}행 삭제`
  if (log.fill !== undefined) return `${log.affected}칸을 ${log.fill}(으)로 채움`
  return '그대로 둠'
}

/**
 * @returns 보고서 화면이 그대로 쓰는 내용. 아직 하지 않은 부분은 null/빈 배열.
 */
export function buildReport(p, rawRows, meta) {
  const issues = detectIssues(rawRows, meta)
  const { rows, log } = applyPreprocess(rawRows, meta, p.preprocess)

  const preprocess = issues.map((issue, i) => {
    const choice = findChoice(p.preprocess, issue)
    return {
      problem: issueLabel(issue),
      action: choice ? ACTION_LABELS[choice.action] : '-',
      reason: choice?.reason ?? '',
      result: log[i] ? fillText(log[i]) : '-',
    }
  })

  const numeric = meta.columns.filter((c) => c.type === 'number').map((c) => c.name)
  const ranking = correlationRanking(rows, TARGET, numeric)

  let model = null
  if (p.model) {
    const r = trainRegression(rows, p.model)
    const top = Object.entries(r.coefficients).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0][0]
    model = { features: r.features, target: r.target, nTrain: r.nTrain, nTest: r.nTest, mae: r.mae, coefficients: r.coefficients, droppedRows: r.droppedRows, top }
  }

  return {
    nickname: p.nickname,
    question: p.question,
    dataset: { title: meta.title, ...meta.card, columns: meta.columns, rawCount: rawRows.length },
    preprocess,
    cleanCount: rows.length,
    correlations: ranking.map((c) => ({ ...c, text: describeCorrelation(c.r) })),
    finding: typeof p.notes['3'] === 'string' ? p.notes['3'] : '',
    charts: p.charts.map((c) => ({ type: c.type, x: c.x, y: c.y, note: c.note ?? '' })),
    model,
    modelNote: typeof p.notes['5'] === 'string' ? p.notes['5'] : '',
    conclusion: p.conclusion,
    limitation: p.limitation,
    rows, // 차트를 그릴 정리된 데이터
  }
}

/** 차트를 쪽마다 2개씩 나눈다 (쪽 중간에서 잘리지 않도록, PRD 5.5) */
export function chunk(items, size) {
  const out = []
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size))
  return out
}

/** 보고서 파일 이름: 학번·이름은 파일 이름에만 쓰고 저장하지 않는다 */
export function reportFileName({ studentId, studentName, nickname }) {
  const who = [studentId, studentName].map((s) => s?.trim()).filter(Boolean).join('_') || nickname
  return `탐험보고서_${who.replace(/[\\/:*?"<>|\s]/g, '_')}.pdf`
}
