import { useEffect } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import MissionLayout, { Button, HelperBubble } from '../components/MissionLayout.jsx'
import missions from '../content/missions/list.json'
import { LAST_MISSION, isDone, isUnlocked, startMission } from '../lib/progress.js'
import { useProgress } from '../state/ProgressContext.jsx'
import NotFound from './NotFound.jsx'

// 미션 실습 화면 — 실제 미션 내용은 4단계에서 Mission0~6 컴포넌트로 채운다.
export default function Mission() {
  const id = Number(useParams().id)
  const mission = missions.find((m) => m.id === id)
  const { progress, update, finishMission } = useProgress()
  const navigate = useNavigate()
  const unlocked = mission && isUnlocked(progress, id)

  // 처음 들어오면 '진행 중'으로 기록
  useEffect(() => {
    if (unlocked) update(startMission, id)
  }, [unlocked, id, update])

  if (!mission) return <NotFound />
  if (!unlocked) return <Navigate to="/map" replace /> // 잠긴 미션은 주소로 직접 들어와도 지도로

  const done = isDone(progress, id)
  const prevTo = id === 0 ? '/map' : `/mission/${id - 1}`
  const nextTo = id === LAST_MISSION ? '/report' : `/mission/${id + 1}`

  // 미션 0(베이스캠프)은 입장하면 완료 (PRD 3 완료 조건 「입장 완료」)
  const completeAndGo = () => {
    finishMission(id)
    navigate(id === 0 ? '/map' : nextTo)
  }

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
          {done && <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">✓ 완료한 미션이에요. 다시 둘러볼 수 있어요.</p>}
        </>
      }
      helper={
        <HelperBubble>
          {id === 0
            ? `${progress.nickname} 대원, 탐험대에 온 걸 환영해요! 준비되면 「탐험 출발!」을 눌러요.`
            : `이번 미션에서는 「${mission.topic}」을(를) 배워요.`}
        </HelperBubble>
      }
      prev={
        <Button to={prevTo} variant="secondary">
          ← 이전
        </Button>
      }
      next={
        done ? (
          <Button to={id === 0 ? '/map' : nextTo}>다음 →</Button>
        ) : id === 0 ? (
          <Button onClick={completeAndGo}>탐험 출발! →</Button>
        ) : (
          <div className="flex items-center gap-3">
            {import.meta.env.DEV && (
              <Button variant="secondary" onClick={completeAndGo} title="개발 중에만 보이는 버튼이에요">
                🛠 개발용: 완료 처리
              </Button>
            )}
            <Button disabled>미션을 완료하면 열려요</Button>
          </div>
        )
      }
    >
      <div className="flex h-full items-center justify-center rounded-xl border-2 border-dashed border-stone-200 text-stone-400">
        작업 영역 (4단계에서 미션 내용이 들어올 자리)
      </div>
    </MissionLayout>
  )
}
