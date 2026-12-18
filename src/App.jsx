import { Navigate, Route, Routes } from 'react-router'
import SaveReminder from './components/SaveReminder.jsx'
import UnsupportedDevice from './components/UnsupportedDevice.jsx'
import { LAST_MISSION, isDone, isUnlocked } from './lib/progress.js'
import { ProgressProvider, useProgress } from './state/ProgressContext.jsx'
import Start from './pages/Start.jsx'
import ExplorerMap from './pages/ExplorerMap.jsx'
import Mission from './pages/Mission.jsx'
import Report from './pages/Report.jsx'
import Certificate from './pages/Certificate.jsx'
import NotFound from './pages/NotFound.jsx'

// 진도가 없으면(탐험을 시작하지 않았으면) 시작 화면으로,
// 보고서는 미션 6이 열려야, 인증서는 미션 6을 완료해야 들어갈 수 있다
function RequireProgress({ children, need }) {
  const { progress } = useProgress()
  if (!progress) return <Navigate to="/" replace />
  if (need === 'report' && !isUnlocked(progress, LAST_MISSION)) return <Navigate to="/map" replace />
  if (need === 'certificate' && !isDone(progress, LAST_MISSION)) return <Navigate to="/map" replace />
  return children
}

export default function App() {
  return (
    <UnsupportedDevice>
      <ProgressProvider>
        <Routes>
          <Route path="/" element={<Start />} />
          <Route path="/map" element={<RequireProgress><ExplorerMap /></RequireProgress>} />
          <Route path="/mission/:id" element={<RequireProgress><Mission /></RequireProgress>} />
          <Route path="/report" element={<RequireProgress need="report"><Report /></RequireProgress>} />
          <Route path="/certificate" element={<RequireProgress need="certificate"><Certificate /></RequireProgress>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <SaveReminder />
      </ProgressProvider>
    </UnsupportedDevice>
  )
}
