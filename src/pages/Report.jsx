import Button from '../components/Button.jsx'
import TopBar from '../components/TopBar.jsx'
import { LAST_MISSION, isDone } from '../lib/progress.js'
import { useProgress } from '../state/ProgressContext.jsx'

// 보고서 — 5단계에서 A4 쪽 단위 미리보기와 PDF 저장을 만든다.
export default function Report() {
  const { progress } = useProgress()
  return (
    <div className="flex min-h-dvh flex-col bg-stone-100">
      <TopBar />
      <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
        <h1 className="text-2xl font-bold text-stone-800">탐험 보고서</h1>
        <p className="text-stone-600">보고서 미리보기와 PDF 저장은 준비 중이에요.</p>
        {isDone(progress, LAST_MISSION) ? (
          <Button to="/certificate">완료 인증서 보기</Button>
        ) : (
          <Button to="/map" variant="secondary">
            탐험 지도로
          </Button>
        )}
      </main>
    </div>
  )
}
