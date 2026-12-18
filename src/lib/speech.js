// 미션 도우미 목소리 — 브라우저에 들어 있는 한국어 음성(Web Speech API)으로 말풍선을 읽는다.
// 파일을 받지 않으니 학교망 부담이 없고, 문구(m0~m6.json)를 고쳐도 목소리가 저절로 따라온다.
// 「목소리 끄기」 선택은 시작 화면 인사와 함께 이 PC에 기억한다(개인 정보 아님).
import { useSyncExternalStore } from 'react'
import { duckMusic } from './bgm.js'

const PREF_KEY = 'sinil-voice-off'
const listeners = new Set()
const emit = () => listeners.forEach((fn) => fn())

let voiceOn = (() => {
  try {
    return localStorage.getItem(PREF_KEY) !== '1'
  } catch {
    return true
  }
})()
let speaking = false

export const isVoiceOn = () => voiceOn

export function setVoiceOn(next) {
  voiceOn = next
  try {
    if (next) localStorage.removeItem(PREF_KEY)
    else localStorage.setItem(PREF_KEY, '1')
  } catch {
    /* 기억 못 해도 지금은 그대로 */
  }
  if (!next) stopSpeaking()
  emit()
}

const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export const useVoiceOn = () => useSyncExternalStore(subscribe, () => voiceOn)
export const useSpeaking = () => useSyncExternalStore(subscribe, () => speaking)

const supported = () => typeof window !== 'undefined' && 'speechSynthesis' in window

// 자연스러운 음성부터: Edge의 Natural/Online → 크롬의 Google → 그 밖의 한국어
function pickVoice() {
  const ko = speechSynthesis.getVoices().filter((v) => v.lang?.toLowerCase().startsWith('ko'))
  return (
    ko.find((v) => /natural|online/i.test(v.name) && /sunhi|seohyeon|yuna|female/i.test(v.name)) ??
    ko.find((v) => /natural|online/i.test(v.name)) ??
    ko.find((v) => /google/i.test(v.name)) ??
    ko[0] ??
    null
  )
}

// 읽을 때는 그림 문자와 꺾쇠를 빼고, 화살표는 쉬어 읽기
export function speakableText(text) {
  return String(text)
    .replace(/[「」『』]/g, '')
    .replace(/[→←↑↓]/g, ', ')
    .replace(/\p{Extended_Pictographic}|\uFE0F/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function setSpeaking(v) {
  if (speaking === v) return
  speaking = v
  duckMusic(v)
  emit()
}

let pending = null // 클릭 전이라 막혔던 문장: 첫 클릭 때 다시
function retryOnGesture(text) {
  if (pending) {
    pending.text = text
    return
  }
  pending = { text }
  const go = (e) => {
    if (e.target.closest?.('[data-voice-toggle]')) return
    document.removeEventListener('pointerdown', go, true)
    document.removeEventListener('keydown', go, true)
    const t = pending?.text
    pending = null
    if (t) speak(t)
  }
  document.addEventListener('pointerdown', go, true)
  document.addEventListener('keydown', go, true)
}

export function speak(text, { force = false } = {}) {
  if (!supported() || (!voiceOn && !force)) return
  const say = speakableText(text)
  if (!say) return
  clearTimeout(startTimer)
  // 크롬은 말하던 것을 멈추자마자 새로 말하면 가끔 삼켜 버려서, 멈춘 뒤 잠깐 쉬고 말한다
  const busy = speechSynthesis.speaking || speechSynthesis.pending
  speechSynthesis.cancel()
  if (busy) startTimer = setTimeout(() => utter(say, text), 80)
  else utter(say, text)
}

let startTimer = 0

function utter(say, text) {
  const u = new SpeechSynthesisUtterance(say)
  u.lang = 'ko-KR'
  u.rate = 1.05
  u.pitch = 1.2 // 도우미 캐릭터답게 조금 높게
  const voice = pickVoice()
  if (voice) u.voice = voice
  u.onstart = () => setSpeaking(true)
  u.onend = () => setSpeaking(false)
  u.onerror = (e) => {
    setSpeaking(false)
    if (e.error === 'not-allowed') retryOnGesture(text)
  }
  speechSynthesis.speak(u)
}

export function stopSpeaking() {
  clearTimeout(startTimer)
  if (supported()) speechSynthesis.cancel()
  setSpeaking(false)
}

// 음성 목록이 늦게 오는 브라우저(크롬) 대비
if (supported()) speechSynthesis.getVoices()
