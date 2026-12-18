// 급식 만족도 가상 데이터 생성 스크립트 (PRD 4.2)
// 실행: npm run make-data  →  src/content/datasets/lunch-2026.csv 를 새로 만든다.
// SEED와 아래 설정값을 바꾸면 패턴·문제 개수가 다른 데이터를 다시 만들 수 있다.
// 바꾼 뒤에는 npm test 로 미션에 필요한 패턴이 그대로 나오는지 꼭 확인할 것.

import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createRandom, normal, shuffle } from '../src/lib/random.js'

const SEED = 2026
const PEOPLE_PER_DAY = 10
const OUT = fileURLToPath(new URL('../src/content/datasets/lunch-2026.csv', import.meta.url))

// 급식일 20일 (2026-03-02 월 ~ 03-27 금), 날마다 대표 메뉴 종류 1개
// 3주차(3/16~3/20)는 특식 주간 → 날짜별 평균 만족도가 이 주에 올라간다.
const SCHEDULE = [
  ['2026-03-02', '밥·반찬류'], ['2026-03-03', '국물류'], ['2026-03-04', '밥·반찬류'], ['2026-03-05', '면류'], ['2026-03-06', '밥·반찬류'],
  ['2026-03-09', '국물류'], ['2026-03-10', '밥·반찬류'], ['2026-03-11', '면류'], ['2026-03-12', '밥·반찬류'], ['2026-03-13', '국물류'],
  ['2026-03-16', '특식'], ['2026-03-17', '면류'], ['2026-03-18', '특식'], ['2026-03-19', '국물류'], ['2026-03-20', '특식'],
  ['2026-03-23', '밥·반찬류'], ['2026-03-24', '면류'], ['2026-03-25', '국물류'], ['2026-03-26', '밥·반찬류'], ['2026-03-27', '밥·반찬류'],
]
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

// 메뉴별 맛·온도 점수의 평균
const TASTE_MEAN = { '밥·반찬류': 3.2, 면류: 3.3, 국물류: 3.2, 특식: 3.9 }
const TEMP_MEAN = { '밥·반찬류': 3.4, 면류: 3.2, 국물류: 3.3, 특식: 3.5 }

// 만족도 = 기준값 + 맛(가장 큼) + 양 + 온도(국물류에서만 큼) + 특식 보너스 + 잡음
// 학년은 만족도에 영향을 주지 않는다 ("차이가 없다"도 발견).
function satisfaction(r, menu, taste, amount, temp) {
  const tempWeight = menu === '국물류' ? 0.5 : 0.08
  const bonus = menu === '특식' ? 0.35 : 0
  return 3.2 + 0.6 * (taste - 3.3) + 0.18 * (amount - 3.4) + tempWeight * (temp - 3.3) + bonus + normal(r, 0, 0.33)
}

const score = (x) => Math.min(5, Math.max(1, Math.round(x)))
const pad = (n) => String(n).padStart(2, '0')

export const COLUMNS = ['응답일시', '요일', '학년', '메뉴 종류', '맛 점수', '양 점수', '온도 점수', '만족도']

export function makeLunchRows(seed = SEED) {
  const r = createRandom(seed)
  const rows = []

  for (const [date, menu] of SCHEDULE) {
    const weekday = WEEKDAYS[new Date(`${date}T12:00:00+09:00`).getUTCDay()]
    // 같은 날 응답 시각이 겹치지 않도록 12:05~12:59 중 10개를 뽑아 정렬
    const minutes = shuffle([...Array(55)].map((_, i) => i + 5), r).slice(0, PEOPLE_PER_DAY).sort((a, b) => a - b)
    for (const m of minutes) {
      const taste = score(normal(r, TASTE_MEAN[menu], 0.9))
      const amount = score(normal(r, 3.4, 0.9))
      const temp = score(normal(r, TEMP_MEAN[menu], 0.9))
      rows.push({
        응답일시: `${date} 12:${pad(m)}`,
        요일: weekday,
        학년: 1 + Math.floor(r() * 3),
        '메뉴 종류': menu,
        '맛 점수': taste,
        '양 점수': amount,
        '온도 점수': temp,
        만족도: score(satisfaction(r, menu, taste, amount, temp)),
      })
    }
  }

  injectProblems(rows, r)
  return rows
}

// 미션 2에서 찾아낼 문제를 일부러 심는다 (PRD 4.2 표)
function injectProblems(rows, r) {
  const picks = shuffle([...rows.keys()], r)
  let k = 0
  const next = () => rows[picks[k++]]

  // 결측치 8칸: 양 점수 5칸, 온도 점수 3칸
  for (let i = 0; i < 5; i++) next()['양 점수'] = null
  for (let i = 0; i < 3; i++) next()['온도 점수'] = null

  // 이상치 4개: 1~5점 설문에서 나올 수 없는 값
  next()['맛 점수'] = 55 // 5를 두 번 누른 입력 오류
  next()['만족도'] = 0
  next()['양 점수'] = 44
  next()['온도 점수'] = 0

  // 중복 4행: 같은 응답이 두 번 제출됨 (바로 다음 줄에 똑같이 끼워 넣음)
  const dupTargets = picks.slice(k, k + 4).sort((a, b) => b - a)
  for (const idx of dupTargets) rows.splice(idx + 1, 0, { ...rows[idx] })
}

function toCsv(rows) {
  const cell = (v) => (v === null || v === undefined ? '' : String(v))
  return [COLUMNS.join(','), ...rows.map((row) => COLUMNS.map((c) => cell(row[c])).join(','))].join('\n') + '\n'
}

// 직접 실행했을 때만 파일을 쓴다 (테스트에서 import할 때는 쓰지 않음)
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const rows = makeLunchRows()
  writeFileSync(OUT, toCsv(rows), 'utf8')
  console.log(`급식 데이터 ${rows.length}행을 만들었어요 → ${OUT}`)
}
