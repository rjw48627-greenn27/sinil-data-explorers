import { useCallback, useEffect, useRef, useState } from 'react'
import Character from './Character.jsx'
import { duckMusic } from '../lib/bgm.js'
import { greetingDuration, greetingText, visibleCount } from '../lib/voiceover.js'

const TEXT = greetingText()
const DURATION = greetingDuration()
const PREF_KEY = 'sinil-voice-off' // 소리 끄기 선택만 기억 (개인 정보 아님)

const readVoiceOff = () => {
  try {
    return localStorage.getItem(PREF_KEY) === '1'
  } catch {
    return false
  }
}
const writeVoiceOff = (off) => {
  try {
    if (off) localStorage.setItem(PREF_KEY, '1')
    else localStorage.removeItem(PREF_KEY)
  } catch {
    /* 저장 못 해도 이번 화면에서는 그대로 동작 */
  }
}
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// 시작 화면에서 미션 도우미가 목소리로 인사하고, 말에 맞춰 말풍선 글자가 타이핑된다.
// 브라우저가 소리 자동 재생을 막으면 글자만 먼저 나오고, 화면을 처음 누르는 순간 목소리와 함께 다시 시작한다.
export default function GuideGreeting({ className = '' }) {
  const audioRef = useRef(null)
  const rafRef = useRef(0)
  const [shown, setShown] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [voiceOff, setVoiceOff] = useState(readVoiceOff)
  const [blocked, setBlocked] = useState(false)

  const runId = useRef(0) // 이전 재생 시도의 늦은 결과(취소 등)가 지금 상태를 덮지 않게

  const stop = useCallback(() => {
    runId.current += 1
    cancelAnimationFrame(rafRef.current)
    audioRef.current?.pause()
    setPlaying(false)
  }, [])

  const run = useCallback(
    (withSound) => {
      stop()
      const id = runId.current
      const audio = audioRef.current
      let clock = 'timer'
      let t0 = performance.now()
      let last = 0
      setShown(0)
      setPlaying(withSound)
      if (withSound && audio) {
        audio.currentTime = 0
        audio
          .play()
          .then(() => {
            if (id !== runId.current) return
            clock = 'audio'
            setBlocked(false)
          })
          .catch((e) => {
            if (id !== runId.current || e.name === 'AbortError') return
            setBlocked(true) // 자동 재생 막힘 → 글자만 진행
            setPlaying(false)
          })
      }
      const tick = () => {
        const t = clock === 'audio' ? audio.currentTime : (performance.now() - t0) / 1000
        const n = reducedMotion() ? TEXT.length : Math.max(last, visibleCount(t))
        if (n !== last) setShown(n)
        last = n
        const finished = clock === 'audio' ? audio.ended || (t >= DURATION && audio.paused) : t >= DURATION
        if (finished) {
          setShown(TEXT.length)
          setPlaying(false)
          return
        }
        rafRef.current = requestAnimationFrame(tick)
      }
      rafRef.current = requestAnimationFrame(tick)
    },
    [stop],
  )

  // 처음 열릴 때 인사 시작
  useEffect(() => {
    const audio = new Audio()
    audio.preload = 'auto'
    audio.src = audio.canPlayType('audio/webm; codecs=opus') ? '/audio/guide-intro.webm' : '/audio/guide-intro.wav'
    audioRef.current = audio
    rafRef.current = requestAnimationFrame(() => run(!readVoiceOff())) // 화면이 그려진 뒤 시작
    return () => {
      runId.current += 1
      cancelAnimationFrame(rafRef.current)
      audio.pause()
      audio.removeAttribute('src')
      audioRef.current = null
    }
  }, [run])

  // 도우미가 말하는 동안 배경음악을 작게
  useEffect(() => {
    duckMusic(playing)
    return () => duckMusic(false)
  }, [playing])

  // 자동 재생이 막혔으면, 화면을 처음 누를 때 목소리와 함께 다시
  useEffect(() => {
    if (!blocked || voiceOff) return
    const onFirst = (e) => {
      if (e.target.closest?.('[data-voice-toggle]')) return
      run(true)
    }
    document.addEventListener('pointerdown', onFirst, { once: true, capture: true })
    document.addEventListener('keydown', onFirst, { once: true, capture: true })
    return () => {
      document.removeEventListener('pointerdown', onFirst, { capture: true })
      document.removeEventListener('keydown', onFirst, { capture: true })
    }
  }, [blocked, voiceOff, run])

  const toggle = () => {
    if (playing) {
      stop()
      setShown(TEXT.length)
      setVoiceOff(true)
      writeVoiceOff(true)
    } else {
      setVoiceOff(false)
      writeVoiceOff(false)
      run(true)
    }
  }

  return (
    <div className={`flex items-end gap-3 ${className}`}>
      <div className="relative w-[290px] rounded-2xl rounded-br-sm bg-white/95 px-4 py-3 text-left shadow-lg ring-1 ring-stone-200">
        <p className="text-sm font-semibold text-amber-700">미션 도우미</p>
        {/* 전체 문장 자리를 미리 잡아 두고 그 위에 타이핑 — 글자가 늘어도 상자 크기가 흔들리지 않게 */}
        <p className="mt-1 grid text-base leading-relaxed text-stone-700">
          <span className="invisible col-start-1 row-start-1" aria-hidden="true">
            {TEXT}
          </span>
          <span className="col-start-1 row-start-1" aria-hidden="true">
            {TEXT.slice(0, shown)}
            {shown < TEXT.length && <span className="ml-0.5 inline-block h-[1.1em] w-0.5 animate-pulse bg-stone-500 align-text-bottom" />}
          </span>
          <span className="sr-only">{TEXT}</span>
        </p>
        <button
          type="button"
          data-voice-toggle
          onClick={toggle}
          className="mt-2 rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800 hover:bg-amber-200"
        >
          {playing ? '🔇 소리 끄기' : '🔊 목소리로 듣기'}
        </button>
      </div>
      <Character who="guide" size={96} />
    </div>
  )
}
