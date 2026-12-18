import TopBar from './TopBar.jsx'
import Button from './Button.jsx'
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
export default function MissionLayout({ missionId, guide, helper, children, prev, next }) {
  return (
    <div className="flex h-dvh min-h-[600px] flex-col bg-stone-50">
      <TopBar />
      <MissionPath current={missionId} />

      <div className="grid min-h-0 flex-1 grid-cols-[240px_minmax(0,1fr)_260px] gap-3 p-3">
        <aside className="overflow-y-auto rounded-2xl bg-white p-4 ring-1 ring-stone-200" aria-label="단계 안내">
          {guide}
        </aside>

        <main className="min-h-0 overflow-auto rounded-2xl bg-white p-4 ring-1 ring-stone-200">{children}</main>

        <aside className="flex flex-col justify-end" aria-label="미션 도우미">
          {helper}
        </aside>
      </div>

      <nav className="flex h-14 shrink-0 items-center justify-between border-t border-stone-200 bg-white px-5">
        <div>{prev}</div>
        <div>{next}</div>
      </nav>
    </div>
  )
}

function MissionPath({ current }) {
  const { progress } = useProgress()
  return (
    <ol className="flex h-11 shrink-0 items-center gap-1 border-b border-stone-200 bg-emerald-50 px-5" aria-label="탐험 경로">
      {missions.map((m, i) => {
        const state = m.id === current ? 'now' : isDone(progress, m.id) ? 'done' : isUnlocked(progress, m.id) ? 'open' : 'locked'
        return (
          <li key={m.id} className="flex items-center gap-1">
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

export function HelperBubble({ children }) {
  return (
    <div className="flex flex-col items-end gap-2">
      <div className="relative rounded-2xl bg-amber-100 p-4 text-base leading-relaxed text-stone-800 shadow-sm">
        {children}
        <span className="absolute -bottom-2 right-10 h-4 w-4 rotate-45 bg-amber-100" aria-hidden="true" />
      </div>
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-amber-200 text-4xl" aria-label="미션 도우미">
        🧭
      </div>
    </div>
  )
}

export { Button }
