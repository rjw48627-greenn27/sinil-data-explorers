import { useEffect } from 'react'
import { Navigate, useParams } from 'react-router'
import missions from '../content/missions/list.json'
import { isUnlocked, startMission } from '../lib/progress.js'
import Mission0 from '../missions/Mission0.jsx'
import Mission1 from '../missions/Mission1.jsx'
import Mission2 from '../missions/Mission2.jsx'
import Mission3 from '../missions/Mission3.jsx'
import Mission4 from '../missions/Mission4.jsx'
import Mission5 from '../missions/Mission5.jsx'
import Mission6 from '../missions/Mission6.jsx'
import { useProgress } from '../state/ProgressContext.jsx'
import NotFound from './NotFound.jsx'

const SCREENS = { 0: Mission0, 1: Mission1, 2: Mission2, 3: Mission3, 4: Mission4, 5: Mission5, 6: Mission6 }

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

  const Screen = SCREENS[id]
  return <Screen key={id} />
}
