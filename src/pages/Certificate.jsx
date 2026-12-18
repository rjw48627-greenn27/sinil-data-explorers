import Button from '../components/Button.jsx'
import TopBar from '../components/TopBar.jsx'

// 완료 인증서 — 5단계에서 배지·레벨·확인 코드와 PNG 저장을 만든다.
export default function Certificate() {
  return (
    <div className="flex min-h-dvh flex-col bg-stone-100">
      <TopBar />
      <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
        <h1 className="text-2xl font-bold text-stone-800">완료 인증서</h1>
        <p className="text-stone-600">인증서 화면은 준비 중이에요.</p>
        <Button to="/map" variant="secondary">탐험 지도로</Button>
      </main>
    </div>
  )
}
