// 미션 0 베이스캠프: 분석 6단계 지도, 캐릭터 소개, 화면 사용법
import content from '../content/missions/m0.json'
import MissionRunner from './MissionRunner.jsx'

export default function Mission0() {
  const s = content.steps
  return (
    <MissionRunner
      id={0}
      done={content.done}
      steps={[
        {
          title: s.map.title,
          helper: s.map.helper,
          content: (
            <ol className="grid grid-cols-3 gap-3">
              {content.stages.map((st, i) => (
                <li key={st.name} className="flex flex-col gap-1 rounded-xl bg-stone-50 p-4 ring-1 ring-stone-200">
                  <span className="text-3xl" aria-hidden="true">
                    {st.icon}
                  </span>
                  <span className="text-sm text-stone-500">미션 {i + 1}</span>
                  <span className="text-lg font-bold text-stone-800">{st.name}</span>
                  <span className="text-base text-stone-600">{st.text}</span>
                </li>
              ))}
            </ol>
          ),
        },
        {
          title: s.crew.title,
          helper: s.crew.helper,
          content: (
            <div className="grid h-full grid-cols-2 gap-4">
              {content.crew.map((c) => (
                <div key={c.name} className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-emerald-50 p-6 text-center">
                  <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-5xl shadow-sm" aria-hidden="true">
                    {c.icon}
                  </span>
                  <span className="text-xl font-bold text-stone-800">{c.name}</span>
                  <span className="text-base text-stone-600">{c.text}</span>
                </div>
              ))}
            </div>
          ),
        },
        {
          title: s.howto.title,
          helper: s.howto.helper,
          content: (
            <ol className="flex flex-col gap-3">
              {content.howto.map((t, i) => (
                <li key={t} className="flex items-start gap-3 rounded-xl bg-stone-50 p-4 text-base text-stone-700 ring-1 ring-stone-200">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">{i + 1}</span>
                  {t}
                </li>
              ))}
            </ol>
          ),
        },
      ]}
    />
  )
}
