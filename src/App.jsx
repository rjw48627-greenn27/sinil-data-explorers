import { Suspense, lazy, useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import SaveReminder from './components/SaveReminder.jsx'
import UnsupportedDevice from './components/UnsupportedDevice.jsx'
import { startMusic } from './lib/bgm.js'
import { LAST_MISSION, isDone, isUnlocked } from './lib/progress.js'
import { ProgressProvider, useProgress } from './state/ProgressContext.jsx'
import Start from './pages/Start.jsx'
import ExplorerMap from './pages/ExplorerMap.jsx'
import NotFound from './pages/NotFound.jsx'

// 첫 화면을 빨리 띄우려고(PRD 8: 3초 이내) 미션·보고서·인증서는 따로 나눠 받는다.
// 대신 첫 화면이 뜨자마자 나머지를 미리 받아 둔다 → 수업 중 인터넷이 잠깐 끊겨도 계속할 수 있다 (PRD 8: 오프라인).
const loadMission = () => import('./pages/Mission.jsx')
const loadReport = () => import('./pages/Report.jsx')
const loadCertificate = () => import('./pages/Certificate.jsx')
const Mission = lazy(loadMission)
const Report = lazy(loadReport)
const Certificate = lazy(loadCertificate)

function usePrefetchAll() {
  useEffect(() => {
    const run = () => {
      loadMission()
      loadReport()
      loadCertificate()
      import('html2canvas-pro') // 보고서 PDF·인증서 PNG 저장용
      import('jspdf')
      for (const src of ['/characters/captain.png', '/characters/guide.png']) new Image().src = src
    }
    const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 1200))
    const id = idle(run)
    return () => (window.cancelIdleCallback ?? clearTimeout)(id)
  }, [])
}

// 진도가 없으면(탐험을 시작하지 않았으면) 시작 화면으로,
// 보고서는 미션 6이 열려야, 인증서는 미션 6을 완료해야 들어갈 수 있다
function RequireProgress({ children, need }) {
  const { progress } = useProgress()
  if (!progress) return <Navigate to="/" replace />
  if (need === 'report' && !isUnlocked(progress, LAST_MISSION)) return <Navigate to="/map" replace />
  if (need === 'certificate' && !isDone(progress, LAST_MISSION)) return <Navigate to="/map" replace />
  return children
}

function Loading() {
  return (
    <div className="flex min-h-dvh items-center justify-center text-lg text-stone-500" role="status">
      🧭 탐험 준비 중…
    </div>
  )
}

export default function App() {
  usePrefetchAll()
  useEffect(() => startMusic(), []) // 배경음악 (자동 재생이 막히면 첫 클릭에 시작)
  return (
    <UnsupportedDevice>
      <ProgressProvider>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Start />} />
            <Route path="/map" element={<RequireProgress><ExplorerMap /></RequireProgress>} />
            <Route path="/mission/:id" element={<RequireProgress><Mission /></RequireProgress>} />
            <Route path="/report" element={<RequireProgress need="report"><Report /></RequireProgress>} />
            <Route path="/certificate" element={<RequireProgress need="certificate"><Certificate /></RequireProgress>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        <SaveReminder />
      </ProgressProvider>
    </UnsupportedDevice>
  )
}
