import { useEffect } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import MissionLayout, { Button, HelperBubble } from '../components/MissionLayout.jsx'
import missions from '../content/missions/list.json'
import { isDone, isUnlocked, startMission } from '../lib/progress.js'
import Mission0 from '../missions/Mission0.jsx'
import Mission1 from '../missions/Mission1.jsx'
import Mission2 from '../missions/Mission2.jsx'
import Mission3 from '../missions/Mission3.jsx'
import Mission4 from '../missions/Mission4.jsx'
import Mission5 from '../missions/Mission5.jsx'
import { useProgress } from '../state/ProgressContext.jsx'
import NotFound from './NotFound.jsx'

const SCREENS = { 0: Mission0, 1: Mission1, 2: Mission2, 3: Mission3, 4: Mission4, 5: Mission5 }

// 미션 화면: 잠금 확인 → '진행 중' 기록 → 미션별 화면
export default function Mission() {
  const id = Number(useParams().id)
  const mission = missions.find((m) => m.id === id)
  const { progress, update } = useProgress()
  const unlocked = mission && isUnlocked(progress, id)

  useEffect(() => {
    if (unlocked) update(startMission, id)
  }, [unlocked, id, update])

  if (!mission) return <NotFound />
  if (!unlocked) return <Navigate to="/map" replace /> // 잠긴 미션은 주소로 직접 들어와도 지도로

  const Screen = SCREENS[id] ?? Mission6Placeholder
  return <Screen key={id} />
}

// 미션 6(보고서)은 5단계에서 만든다
function Mission6Placeholder() {
  const { progress, finishMission } = useProgress()
  const navigate = useNavigate()
  return (
    <MissionLayout
      missionId={6}
      guide={<h1 className="text-xl font-bold text-stone-800">🏆 탐험 보고서</h1>}
      helper={<HelperBubble>보고서 만들기는 곧 열려요!</HelperBubble>}
      prev={
        <Button to="/mission/5" variant="secondary">
          ← 이전
        </Button>
      }
      next={
        isDone(progress, 6) ? (
          <Button to="/report">보고서로 →</Button>
        ) : import.meta.env.DEV ? (
          <Button
            variant="secondary"
            onClick={() => {
              finishMission(6)
              navigate('/report')
            }}
          >
            🛠 개발용: 완료 처리
          </Button>
        ) : (
          <Button disabled>준비 중</Button>
        )
      }
    >
      <div className="flex h-full items-center justify-center rounded-xl border-2 border-dashed border-stone-200 text-stone-400">보고서 미리보기와 PDF 저장이 들어올 자리</div>
    </MissionLayout>
  )
}
