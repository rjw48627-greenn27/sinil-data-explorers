// 완료 인증서의 확인 코드 (PRD 5.6)
// 진도 내용(별명·XP·힌트 수·완료 날짜·배지 수)으로 계산한 짧은 코드다. 참고용 표시이며 보안 인증이 아니다.
// 3차 교사 확인 페이지(/check)는 인증서에 적힌 값들을 입력받아 같은 함수로 다시 계산해 비교한다.

import { LAST_MISSION } from './progress.js'

const SALT = 'sinil-data-explorers/v1'
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ' // 헷갈리는 0·O·1·I 제외

/** 32비트 FNV-1a 해시 */
function fnv1a(text) {
  let h = 0x811c9dc5
  for (const ch of new TextEncoder().encode(text)) {
    h ^= ch
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h
}

/** 한국 시간 날짜 'YYYY-MM-DD' */
export function kstDate(iso) {
  return new Date(new Date(iso).getTime() + 9 * 3600 * 1000).toISOString().slice(0, 10)
}

/** 인증서에 적히는 값들 */
export function certificateFacts(p) {
  const finishedAt = p.completedAt?.[String(LAST_MISSION)] ?? p.savedAt
  return { nickname: p.nickname, xp: p.xp, hintsUsed: p.hintsUsed, badges: p.badges.length, date: kstDate(finishedAt), finishedAt }
}

/** 확인 코드 'XXXX-XXXX' — 같은 값이면 늘 같은 코드 */
export function verificationCode({ nickname, xp, hintsUsed, badges, date }) {
  let a = fnv1a(`${SALT}|${nickname}|${xp}|${hintsUsed}|${badges}|${date}`)
  let b = fnv1a(`${date}|${a}|${SALT}`)
  let out = ''
  for (let i = 0; i < 8; i++) {
    const src = i < 4 ? a : b
    out += ALPHABET[src % 32]
    if (i < 4) a = Math.floor(a / 32)
    else b = Math.floor(b / 32)
  }
  return `${out.slice(0, 4)}-${out.slice(4)}`
}
