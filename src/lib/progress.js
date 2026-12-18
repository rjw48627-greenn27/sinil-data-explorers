// 진도(탐험 기록) 형식과 규칙 — 화면과 상관없는 순수 함수만 둔다 (테스트하기 쉽게)
// localStorage와 탐험 일지 파일(.json)이 모두 이 형식을 쓴다 (PRD 5.1, 5.3, 7.4)
// 학번·이름은 이 형식에 절대 넣지 않는다.

import missions from '../content/missions/list.json'
import settings from '../content/settings.json'

export const PROGRESS_VERSION = 1
export const DATASET_ID = 'lunch-2026'
export const LAST_MISSION = missions[missions.length - 1].id

/** 별명을 비워 두면 '대원' + 임의 4자리 (파일 이름 겹침 방지, PRD 5.3) */
export function defaultNickname(random = Math.random) {
  return `대원${String(Math.floor(random() * 10000)).padStart(4, '0')}`
}

export function createProgress(nickname, now = new Date()) {
  return {
    version: PROGRESS_VERSION,
    datasetId: DATASET_ID,
    savedAt: now.toISOString(),
    nickname: nickname?.trim() || defaultNickname(),
    xp: 0,
    badges: [],
    missions: {}, // { "0": "done", "1": "in-progress" }
    question: null, // 미션 1 탐구 질문
    preprocess: [], // 미션 2 처리 선택 (preprocess.js 형식)
    notes: {}, // 미션별 해석 문장
    charts: [], // 미션 4에서 저장한 차트 설정
    model: null, // 미션 5 모델 설정
    conclusion: '', // 미션 6 결론
    limitation: '', // 미션 6 한계·더 알아보고 싶은 점
    reportSavedAt: null, // 보고서 PDF를 처음 저장한 시각 (미션 6 완료 조건)
    completedAt: {}, // 미션별 완료 시각 { "6": "2026-..." } — 인증서 완료 일시
    answered: {}, // 확인 질문 기록 { "1-q1": "first" | "retry" | "revealed" } — 첫 시도 정답 XP 중복 방지
    staleNotes: [], // 미션 2 처리를 바꿔서 다시 확인해야 하는 해석 (PRD 3.4-3) 예: ["3", "4"]
    hintsUsed: 0,
  }
}

// ── 미션별 기록 ───────────────────────────────────────────────

/** 확인 질문을 끝냈는지 (맞혔거나 힌트로 정답을 봄) */
export function isAnswered(p, questionId) {
  return ['first', 'retry', 'revealed'].includes(p.answered[questionId])
}

export function setQuestion(p, question) {
  return { ...p, question }
}

const AFFECTED_BY_PREPROCESS = ['3', '4', '5']

/** 미션 2 처리 선택을 바꾸면 그 뒤 미션 결과가 달라지는지 (확인 창을 띄울지) */
export function preprocessChangeAffectsLater(p, choice) {
  const prev = p.preprocess.find((c) => c.issue === choice.issue && (c.column ?? null) === (choice.column ?? null))
  if (!prev || prev.action === choice.action) return false
  return AFFECTED_BY_PREPROCESS.some((id) => p.missions[id] || hasNote(p, id))
}

function hasNote(p, id) {
  const n = p.notes[id]
  return Array.isArray(n) ? n.length > 0 : Boolean(n)
}

/**
 * 미션 2 처리 선택 하나를 저장한다. 처리 방법(action)이 바뀌면 미션 3~5의 해석에
 * "데이터가 바뀌었어요" 표시를 붙인다 (해석 문장은 지우지 않는다).
 */
export function setPreprocessChoice(p, choice) {
  const same = (c) => c.issue === choice.issue && (c.column ?? null) === (choice.column ?? null)
  const prev = p.preprocess.find(same)
  const preprocess = prev ? p.preprocess.map((c) => (same(c) ? { ...c, ...choice } : c)) : [...p.preprocess, choice]
  const actionChanged = prev && prev.action !== choice.action
  const stale = actionChanged ? AFFECTED_BY_PREPROCESS.filter((id) => hasNote(p, id) || p.missions[id] === 'done') : []
  return { ...p, preprocess, staleNotes: [...new Set([...p.staleNotes, ...stale])] }
}

/** 해석을 다시 확인했다고 표시 */
export function clearStale(p, missionId) {
  return { ...p, staleNotes: p.staleNotes.filter((id) => id !== String(missionId)) }
}

/** 미션 4: 차트 저장 (같은 설정은 해석만 갱신). 차트 해석을 처음 쓰면 해석 XP */
export function saveChart(p, chart) {
  const same = (c) => c.type === chart.type && c.x === chart.x && c.y === chart.y
  const charts = p.charts.some(same) ? p.charts.map((c) => (same(c) ? chart : c)) : [...p.charts, chart]
  const firstNote = !hasNote(p, '4') && chart.note
  return {
    ...clearStale(p, '4'),
    charts,
    notes: { ...p.notes, 4: charts.map((c) => c.note).filter(Boolean) },
    xp: p.xp + (firstNote ? settings.xp.note : 0),
  }
}

export function removeChart(p, index) {
  const charts = p.charts.filter((_, i) => i !== index)
  return { ...p, charts, notes: { ...p.notes, 4: charts.map((c) => c.note).filter(Boolean) } }
}

/** 미션 5: 모델 설정 저장 (결과는 저장하지 않고 열 때마다 다시 계산, PRD 3.4) */
export function setModel(p, model) {
  return { ...p, model }
}

/** 미션 6: 결론·한계 저장. 결론을 처음 쓰면 해석 XP */
export function setConclusion(p, { conclusion, limitation }) {
  const first = !p.conclusion && conclusion
  return { ...p, conclusion, limitation, xp: p.xp + (first ? settings.xp.note : 0) }
}

/** 미션 6: 보고서 PDF 저장 기록 (처음 시각만 남김) */
export function markReportSaved(p, now = new Date()) {
  return p.reportSavedAt ? p : { ...p, reportSavedAt: now.toISOString() }
}

export const isDone =(p, id) => p.missions[String(id)] === 'done'

/** 미션 0은 늘 열려 있고, 그 뒤는 앞 미션을 완료해야 열린다 */
export function isUnlocked(p, id) {
  return id === 0 || isDone(p, id - 1)
}

/** 지금 해야 할 미션: 완료하지 않은 첫 미션 (모두 끝났으면 마지막 미션) */
export function currentMission(p) {
  return missions.find((m) => !isDone(p, m.id)) ?? missions[missions.length - 1]
}

export function levelOf(p) {
  if (isDone(p, LAST_MISSION)) return settings.finalLevel
  return [...settings.levels].reverse().find((l) => p.xp >= l.minXp).name
}

/** 다음 레벨까지 진행률 (XP 바) */
export function levelProgress(p) {
  const levels = settings.levels
  const idx = levels.findLastIndex((l) => p.xp >= l.minXp)
  const cur = levels[idx]
  const next = levels[idx + 1]
  if (!next) return { from: cur.minXp, to: null, ratio: 1 }
  return { from: cur.minXp, to: next.minXp, ratio: (p.xp - cur.minXp) / (next.minXp - cur.minXp) }
}

export function startMission(p, id) {
  if (p.missions[String(id)]) return p
  return { ...p, missions: { ...p.missions, [String(id)]: 'in-progress' } }
}

/** 미션 완료: 상태·배지·XP를 한 번만 준다 (다시 완료해도 XP 중복 없음) */
export function completeMission(p, id, now = new Date()) {
  if (isDone(p, id)) return p
  const m = missions.find((x) => x.id === id)
  return {
    ...p,
    missions: { ...p.missions, [String(id)]: 'done' },
    completedAt: { ...p.completedAt, [String(id)]: now.toISOString() },
    badges: p.badges.includes(m.badgeName) ? p.badges : [...p.badges, m.badgeName],
    xp: p.xp + settings.xp.missionComplete,
  }
}

/**
 * 확인 질문 결과 기록. 첫 시도에 맞혀야 XP를 준다 (PRD 3.1)
 * result: 'correct' | 'wrong' | 'revealed'(힌트 ③단계로 정답 봄)
 */
export function recordAnswer(p, questionId, result) {
  const prev = p.answered[questionId]
  if (prev === 'first' || prev === 'retry' || prev === 'revealed') return p // 이미 끝난 문항
  if (result === 'correct') {
    const firstTry = prev === undefined
    return {
      ...p,
      answered: { ...p.answered, [questionId]: firstTry ? 'first' : 'retry' },
      xp: p.xp + (firstTry ? settings.xp.firstTryCorrect : 0),
    }
  }
  if (result === 'revealed') return { ...p, answered: { ...p.answered, [questionId]: 'revealed' } }
  return { ...p, answered: { ...p.answered, [questionId]: 'wrong' } } // 틀림 → 이후 맞혀도 XP 없음
}

/** 해석 기록 저장: 미션마다 처음 쓸 때만 XP */
export function saveNote(p, missionId, text) {
  const key = String(missionId)
  const hadNote = Boolean(p.notes[key])
  return {
    ...clearStale(p, key),
    notes: { ...p.notes, [key]: text },
    xp: p.xp + (!hadNote && text ? settings.xp.note : 0),
  }
}

export function addHintUse(p) {
  return { ...p, hintsUsed: p.hintsUsed + 1 }
}

// ── 탐험 일지 파일 ────────────────────────────────────────────

/** 탐험일지_별명_날짜.json */
export function journalFileName(p, now = new Date()) {
  const d = new Date(now.getTime() + 9 * 3600 * 1000).toISOString().slice(0, 10) // 한국 시간 날짜
  const safe = p.nickname.replace(/[\\/:*?"<>|\s]/g, '_')
  return `탐험일지_${safe}_${d}.json`
}

export class JournalError extends Error {}

/**
 * 불러온 파일 내용을 검사해 진도로 바꾼다. 문제가 있으면 학생에게 보여 줄 문장으로 JournalError를 던진다.
 */
export function parseJournal(text) {
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new JournalError('탐험 일지 파일이 아니에요. 「탐험 일지 저장」으로 받은 .json 파일을 골라 주세요.')
  }
  const looksRight =
    data && typeof data === 'object' && typeof data.version === 'number' && typeof data.nickname === 'string' && data.missions && typeof data.missions === 'object'
  if (!looksRight) {
    throw new JournalError('탐험 일지 파일이 아니에요. 「탐험 일지 저장」으로 받은 .json 파일을 골라 주세요.')
  }
  if (data.version > PROGRESS_VERSION) {
    throw new JournalError('더 새로운 버전의 앱에서 만든 탐험 일지예요. 선생님께 알려 주세요.')
  }
  if (data.datasetId !== DATASET_ID) {
    throw new JournalError('다른 데이터로 탐험한 일지예요. 이 탐험에서는 불러올 수 없어요.')
  }
  // 이전 버전 변환은 여기서 한다 (지금은 버전 1뿐).
  // 아는 칸만 가져오고(파일에 다른 내용이 있어도 버림), 빠지거나 형식이 다른 칸은 기본값으로 채운다.
  const base = createProgress(data.nickname)
  const out = {}
  for (const [key, def] of Object.entries(base)) {
    const v = data[key]
    const sameKind = v !== undefined && (def === null || v === null || Array.isArray(def) === Array.isArray(v)) && (def === null || v === null || typeof v === typeof def)
    out[key] = sameKind ? v : def
  }
  out.version = PROGRESS_VERSION
  return out
}
