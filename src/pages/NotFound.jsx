import Button from '../components/Button.jsx'

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-stone-50 p-8 text-center">
      <p className="text-5xl" aria-hidden="true">🗺️</p>
      <h1 className="text-2xl font-bold text-stone-800">길을 잃었어요</h1>
      <p className="text-stone-600">이 주소에는 탐험할 곳이 없어요.</p>
      <Button to="/map">탐험 지도로 돌아가기</Button>
    </main>
  )
}
