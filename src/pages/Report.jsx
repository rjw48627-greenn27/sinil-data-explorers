import Button from '../components/Button.jsx'
import TopBar from '../components/TopBar.jsx'

// 보고서 — 5단계에서 A4 쪽 단위 미리보기와 PDF 저장을 만든다.
export default function Report() {
  return (
    <div className="flex min-h-dvh flex-col bg-stone-100">
      <TopBar />
      <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
        <h1 className="text-2xl font-bold text-stone-800">탐험 보고서</h1>
        <p className="text-stone-600">보고서 미리보기와 PDF 저장은 준비 중이에요.</p>
        <Button to="/certificate">완료 인증서 보기</Button>
      </main>
    </div>
  )
}
