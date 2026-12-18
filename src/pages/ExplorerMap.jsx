import { Link } from 'react-router'
import TopBar from '../components/TopBar.jsx'
import missions from '../content/missions/list.json'

// 탐험 지도(홈) — 잠금·진도·XP는 3단계에서 실제 저장값과 연결. 지금은 모든 미션을 열어 둔다.
export default function ExplorerMap() {
  return (
    <div className="flex min-h-dvh flex-col bg-stone-50">
      <TopBar>
        <span className="text-sm text-stone-500">신입 대원 · 0XP</span>
      </TopBar>
      <main className="mx-auto w-full max-w-5xl flex-1 p-6">
        <h1 className="mb-5 text-2xl font-bold text-stone-800">탐험 지도</h1>
        <ol className="grid grid-cols-4 gap-4">
          {missions.map((m) => (
            <li key={m.id}>
              <Link
                to={`/mission/${m.id}`}
                className="flex h-full flex-col gap-2 rounded-2xl bg-white p-4 ring-1 ring-stone-200 transition hover:ring-emerald-400 focus-visible:outline-3 focus-visible:outline-emerald-500"
              >
                <span className="text-3xl" aria-hidden="true">{m.badge}</span>
                <span className="text-sm text-stone-500">미션 {m.id}</span>
                <span className="text-lg font-bold text-stone-800">{m.name}</span>
                <span className="text-sm text-stone-600">{m.topic}</span>
              </Link>
            </li>
          ))}
        </ol>
      </main>
    </div>
  )
}
