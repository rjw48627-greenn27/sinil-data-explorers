import { useParams } from 'react-router'
import MissionLayout, { Button, HelperBubble } from '../components/MissionLayout.jsx'
import missions from '../content/missions/list.json'
import NotFound from './NotFound.jsx'

// 미션 실습 화면 — 실제 미션 내용은 4단계에서 Mission0~6 컴포넌트로 채운다.
export default function Mission() {
  const id = Number(useParams().id)
  const mission = missions.find((m) => m.id === id)
  if (!mission) return <NotFound />

  const prevTo = id === 0 ? '/map' : `/mission/${id - 1}`
  const nextTo = id === 6 ? '/report' : `/mission/${id + 1}`

  return (
    <MissionLayout
      missionId={id}
      guide={
        <>
          <p className="text-sm text-stone-500">미션 {id}</p>
          <h1 className="mb-4 text-xl font-bold text-stone-800">{mission.name}</h1>
          <ol className="flex flex-col gap-2 text-base text-stone-700">
            {['안내', '실습', '확인 질문', '해석 기록', '완료'].map((step, i) => (
              <li key={step} className={i === 0 ? 'font-bold text-emerald-700' : ''}>
                {i + 1}. {step}
              </li>
            ))}
          </ol>
        </>
      }
      helper={<HelperBubble>이번 미션에서는 「{mission.topic}」을(를) 배워요. 준비되면 아래 「다음」을 눌러요!</HelperBubble>}
      prev={<Button to={prevTo} variant="secondary">← 이전</Button>}
      next={<Button to={nextTo}>다음 →</Button>}
    >
      <div className="flex h-full items-center justify-center rounded-xl border-2 border-dashed border-stone-200 text-stone-400">
        작업 영역 (데이터 표·차트가 들어올 자리)
      </div>
    </MissionLayout>
  )
}
