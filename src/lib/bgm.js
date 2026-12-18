// 배경음악 — 앱 전체에서 하나만 돌고, 화면을 옮겨도 끊기지 않는다.
// 켜기/끄기 선택은 이 PC에 기억(개인 정보 아님). 크롬이 자동 재생을 막으면 화면을 처음 누를 때 시작한다.
import { useSyncExternalStore } from 'react'

const PREF_KEY = 'sinil-music-off'
const VOLUME = 0.25 // 미션 안내·목소리를 가리지 않게 작게
const DUCKED = 0.06 // 도우미 목소리가 나올 때

let audio = null
let on = readOn()
let ducked = false
let waiting = false
const listeners = new Set()

function readOn() {
  try {
    return localStorage.getItem(PREF_KEY) !== '1'
  } catch {
    return true
  }
}

function element() {
  if (!audio) {
    audio = new Audio()
    audio.loop = true
    audio.preload = 'none' // 켜질 때만 받는다
    audio.src = audio.canPlayType('audio/webm; codecs=opus') ? '/audio/bgm.webm' : '/audio/bgm.mp3'
  }
  return audio
}

const applyVolume = () => {
  if (audio) audio.volume = ducked ? DUCKED : VOLUME
}

function waitForGesture() {
  if (waiting) return
  waiting = true
  const go = (e) => {
    if (e.target.closest?.('[data-music-toggle]')) return // 켜기/끄기 버튼은 버튼이 알아서
    stopWaiting()
    play()
  }
  const stopWaiting = () => {
    waiting = false
    document.removeEventListener('pointerdown', go, true)
    document.removeEventListener('keydown', go, true)
  }
  document.addEventListener('pointerdown', go, true)
  document.addEventListener('keydown', go, true)
}

function play() {
  if (!on) return
  const a = element()
  applyVolume()
  a.play().catch((e) => {
    if (e.name === 'NotAllowedError') waitForGesture()
  })
}

const emit = () => listeners.forEach((fn) => fn())

export function startMusic() {
  play()
}

export function setMusicOn(next) {
  on = next
  try {
    if (next) localStorage.removeItem(PREF_KEY)
    else localStorage.setItem(PREF_KEY, '1')
  } catch {
    /* 기억 못 해도 지금은 그대로 */
  }
  if (next) play()
  else audio?.pause()
  emit()
}

export function duckMusic(down) {
  ducked = down
  applyVolume()
}

const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export const useMusicOn = () => useSyncExternalStore(subscribe, () => on)
