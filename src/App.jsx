import { Route, Routes } from 'react-router'
import UnsupportedDevice from './components/UnsupportedDevice.jsx'
import Start from './pages/Start.jsx'
import ExplorerMap from './pages/ExplorerMap.jsx'
import Mission from './pages/Mission.jsx'
import Report from './pages/Report.jsx'
import Certificate from './pages/Certificate.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <UnsupportedDevice>
      <Routes>
        <Route path="/" element={<Start />} />
        <Route path="/map" element={<ExplorerMap />} />
        <Route path="/mission/:id" element={<Mission />} />
        <Route path="/report" element={<Report />} />
        <Route path="/certificate" element={<Certificate />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </UnsupportedDevice>
  )
}
