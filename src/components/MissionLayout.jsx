import { useEffect, useRef } from 'react'
import TopBar from './TopBar.jsx'
import { setVoiceOn, speak, stopSpeaking, useSpeaking, useVoiceOn } from '../lib/speech.js'
import Button from './Button.jsx'
import Character from './Character.jsx'
import missions from '../content/missions/list.json'
import { isDone, isUnlocked } from '../lib/progress.js'
import { useProgress } from '../state/ProgressContext.jsx'

// 미션 실습 화면의 기본 틀 (PRD 6.1: 1366×650 안에서 스크롤 없이 주요 조작이 보이도록)
//  ┌ 머리줄 ───────────────────────────────────────────┐
//  │ 진행 경로 (미션 0~6)                               │
//  ├ 단계 안내 ┬ 작업 영역(표·차트) ───────┬ 도우미 ────┤
//  │           │                           │   말풍선   │
//  ├───────────┴───────────────────────────┴────────────┤
//  │ 이전                                          다음 │
//  └────────────────────────────────────────────────────┘
// 작업 영역만 안쪽 스크롤을 허용하고, 나머지는 화면에 고정한다.
// 휴대폰(768px 미만): 단계 안내 → 도우미 → 작업 영역 순서로 세로로 쌓고 화면 전체를 스크롤, 이전·다음은 아래에 고정.
export default function MissionLayout({ missionId, guide, helper, children, prev, next }) {
  return (
    <div className="flex min-h-dvh flex-col bg-stone-50 md:h-dvh md:min-h-[600px]">
      <TopBar />
      <MissionPath current={missionId} />

      <div className="flex flex-1 flex-col gap-3 p-3 md:grid md:min-h-0 md:grid-cols-[240px_minmax(0,1fr)_260px]">
        <aside className="rounded-2xl bg-white p-3 ring-1 ring-stone-200 md:overflow-y-auto md:p-4" aria-label="단계 안내">
          {guide}
        </aside>

        <main className="order-3 rounded-2xl bg-white p-3 ring-1 ring-stone-200 md:order-none md:min-h-0 md:overflow-auto md:p-4">{children}</main>

        <aside className="order-2 flex flex-col justify-end md:order-none" aria-label="미션 도우미">
          {helper}
        </aside>
      </div>

      <nav className="sticky bottom-0 z-20 flex h-14 shrink-0 items-center justify-between gap-2 border-t border-stone-200 bg-white px-3 md:static md:px-5">
        <div>{prev}</div>
        <div>{next}</div>
      </nav>
    </div>
  )
}

/** 좁은 화면에서 가로로 넘치는 목록이 지금 위치(aria-current)를 보이게 스크롤한다 */
// eslint-disable-next-line react-refresh/only-export-components
export function useScrollCurrentIntoView(dep) {
  const ref = useRef(null)
  useEffect(() => {
    const list = ref.current
    const item = list?.querySelector('[aria-current]')
    if (!list || !item || list.scrollWidth <= list.clientWidth) return
    list.scrollLeft = item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2
  }, [dep])
  return ref
}

function MissionPath({ current }) {
  const { progress } = useProgress()
  const ref = useScrollCurrentIntoView(current)
  return (
    <ol ref={ref} className="relative flex h-11 shrink-0 items-center gap-1 overflow-x-auto border-b border-stone-200 bg-emerald-50 px-3 md:px-5" aria-label="탐험 경로">
      {missions.map((m, i) => {
        const state = m.id === current ? 'now' : isDone(progress, m.id) ? 'done' : isUnlocked(progress, m.id) ? 'open' : 'locked'
        return (
          <li key={m.id} className="flex shrink-0 items-center gap-1 whitespace-nowrap">
            <span
              aria-current={state === 'now' ? 'step' : undefined}
              className={
                'rounded-full px-3 py-1 text-sm ' +
                (state === 'now'
                  ? 'bg-emerald-600 font-bold text-white'
                  : state === 'done'
                    ? 'bg-white text-emerald-800 ring-1 ring-emerald-300'
                    : state === 'open'
                      ? 'bg-white text-stone-700 ring-1 ring-stone-300'
                      : 'text-stone-400')
              }
            >
              {state === 'done' ? '✓ ' : state === 'locked' ? '🔒 ' : ''}
              {m.id}. {m.name}
            </span>
            {i < missions.length - 1 && <span className="text-stone-300" aria-hidden="true">›</span>}
          </li>
        )
      })}
    </ol>
  )
}

// 도우미 말풍선: 말이 바뀔 때마다(단계 이동·힌트·채점) 목소리로 읽어 준다
export function HelperBubble({ children }) {
  const ref = useRef(null)
  const voiceOn = useVoiceOn()
  const speaking = useSpeaking()
  const lastRef = useRef('')

  // 말풍선에 실제로 보이는 글을 읽는다 (글이 바뀌었을 때만)
  useEffect(() => {
    const t = ref.current?.innerText.trim() ?? ''
    if (!t || t === lastRef.current) return
    lastRef.current = t
    speak(t)
  })
  // 화면을 떠나면 멈춤
  useEffect(
    () => () => {
      lastRef.current = ''
      stopSpeaking()
    },
    [],
  )

  const toggle = () => {
    if (speaking) {
      setVoiceOn(false)
    } else {
      if (!voiceOn) setVoiceOn(true)
      speak(ref.current?.innerText ?? '', { force: true })
    }
  }

  return (
    <div className="flex flex-row-reverse items-end gap-2 md:flex-col md:items-end">
      <div role="status" aria-live="polite" className="relative min-w-0 flex-1 rounded-2xl bg-amber-100 p-3 text-base leading-relaxed text-stone-800 shadow-sm md:flex-none md:p-4">
        <div ref={ref}>{children}</div>
        <span className="absolute bottom-4 -left-2 h-4 w-4 rotate-45 bg-amber-100 md:-bottom-2 md:left-auto md:right-10" aria-hidden="true" />
      </div>
      <div className="flex shrink-0 flex-col-reverse items-center gap-1 md:flex-row md:items-end md:gap-2">
        <button
          type="button"
          data-voice-toggle
          onClick={toggle}
          aria-label={speaking ? '목소리 끄기' : '다시 듣기'}
          className="rounded-full bg-amber-100 px-2 py-1 text-sm font-semibold text-amber-800 hover:bg-amber-200 md:mb-1 md:px-3"
        >
          {speaking ? '🔇' : '🔊'}
          <span className="hidden md:inline">{speaking ? ' 목소리 끄기' : ' 다시 듣기'}</span>
        </button>
        <span className="md:hidden">
          <Character who="guide" size={52} />
        </span>
        <span className="hidden md:block">
          <Character who="guide" size={88} />
        </span>
      </div>
    </div>
  )
}

export { Button }
