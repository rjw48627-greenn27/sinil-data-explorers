// 브라우저 localStorage에 진도를 저장한다 (PRD 5.1)
// 서버로 가지 않으며, 다른 PC에서는 보이지 않고, 브라우저 기록 삭제·PC 초기화 시 사라진다.
// 게스트 모드 등에서 localStorage를 쓸 수 없어도 앱이 멈추지 않도록 모든 접근을 try로 감싼다.

import { parseJournal } from './progress.js'

const KEY = 'sinil-data-explorers/progress'

export function loadSaved() {
  try {
    const text = localStorage.getItem(KEY)
    return text ? parseJournal(text) : null
  } catch {
    return null // 깨진 기록은 없는 것으로 본다
  }
}

/** @returns {boolean} 저장에 성공했는지 */
export function saveProgress(progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress))
    return true
  } catch {
    return false
  }
}

/** 이 브라우저에서 localStorage를 쓸 수 있는지 (시크릿·게스트 모드·용량 부족 대비) */
export function storageAvailable() {
  try {
    const probe = `${KEY}/probe`
    localStorage.setItem(probe, '1')
    localStorage.removeItem(probe)
    return true
  } catch {
    return false
  }
}

export function clearSaved() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // 지울 수 없으면 그대로 둔다
  }
}

/** JSON 파일로 내려받기 (탐험 일지) */
export function downloadJson(data, fileName) {
  downloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), fileName)
}

/** 파일 내려받기 (보고서 PDF, 인증서 PNG, 탐험 일지) */
export function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
