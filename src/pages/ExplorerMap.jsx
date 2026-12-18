import { Link } from 'react-router'
import TopBar from '../components/TopBar.jsx'
import missions from '../content/missions/list.json'
import { currentMission, isDone, isUnlocked } from '../lib/progress.js'
import { useProgress } from '../state/ProgressContext.jsx'

// 탐험 지도(홈): 앞 미션을 완료해야 다음 미션이 열린다 (PRD 3)
export default function ExplorerMap() {
  const { progress, storageOk } = useProgress()
  const now = currentMission(progress)

  return (
    <div className="flex min-h-dvh flex-col bg-stone-50">
      <TopBar />
      <main className="mx-auto w-full max-w-5xl flex-1 p-6">
        <div className="mb-5 flex items-end justify-between">
          <h1 className="text-2xl font-bold text-stone-800">탐험 지도</h1>
          <p className="text-sm text-stone-500">
            획득한 배지 {progress.badges.length}/{missions.length}
          </p>
        </div>

        {!storageOk && (
          <p role="alert" className="mb-4 rounded-xl bg-amber-100 px-4 py-3 text-sm text-amber-900">
            이 브라우저에는 진도가 자동 저장되지 않아요(시크릿·게스트 모드일 수 있어요). 「💾 탐험 일지 저장」으로 자주 저장해 주세요.
          </p>
        )}

        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4 md:gap-4">
          {missions.map((m) => (
            <li key={m.id}>
              <MissionCard mission={m} done={isDone(progress, m.id)} unlocked={isUnlocked(progress, m.id)} current={m.id === now.id && !isDone(progress, m.id)} />
            </li>
          ))}
        </ol>
      </main>
    </div>
  )
}

function MissionCard({ mission: m, done, unlocked, current }) {
  const status = done ? '완료' : current ? '지금 할 미션' : unlocked ? '열림' : '잠김'
  const body = (
    <>
      <div className="flex items-start justify-between">
        <span className={`text-3xl ${unlocked ? '' : 'opacity-30 grayscale'}`} aria-hidden="true">
          {m.badge}
        </span>
        <span
          className={
            'rounded-full px-2 py-0.5 text-xs font-semibold ' +
            (done ? 'bg-emerald-100 text-emerald-800' : current ? 'bg-amber-100 text-amber-800' : unlocked ? 'bg-stone-100 text-stone-600' : 'bg-stone-100 text-stone-400')
          }
        >
          {done ? '✓ ' : unlocked ? '' : '🔒 '}
          {status}
        </span>
      </div>
      <span className="text-sm text-stone-500">미션 {m.id}</span>
      <span className={`text-lg font-bold ${unlocked ? 'text-stone-800' : 'text-stone-400'}`}>{m.name}</span>
      <span className={`text-sm ${unlocked ? 'text-stone-600' : 'text-stone-400'}`}>{m.topic}</span>
      {done && <span className="text-sm font-semibold text-emerald-700">배지: {m.badgeName}</span>}
    </>
  )

  const base = 'flex h-full flex-col gap-2 rounded-2xl p-4 ring-1 transition'
  if (!unlocked) {
    return (
      <div className={`${base} bg-stone-100 ring-stone-200`} aria-label={`미션 ${m.id} ${m.name}, 잠김: 앞 미션을 완료하면 열려요`}>
        {body}
      </div>
    )
  }
  return (
    <Link
      to={`/mission/${m.id}`}
      className={`${base} bg-white hover:ring-emerald-400 focus-visible:outline-3 focus-visible:outline-emerald-500 ${current ? 'ring-2 ring-amber-400' : 'ring-stone-200'}`}
    >
      {body}
    </Link>
  )
}
