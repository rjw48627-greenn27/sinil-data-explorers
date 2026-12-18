import Button from '../components/Button.jsx'

// 시작 화면 — 이어하기/새 탐험, 탐험 일지 불러오기는 3단계에서 연결
export default function Start() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-gradient-to-b from-emerald-50 to-amber-50 p-8">
      <div className="text-center">
        <p className="text-6xl" aria-hidden="true">🧭</p>
        <h1 className="mt-3 text-4xl font-extrabold text-emerald-900">Hello 탐험대!</h1>
        <p className="mt-2 text-lg text-stone-600">신일 데이터 탐험대에 오신 것을 환영해요.</p>
      </div>

      <div className="flex gap-3">
        <Button to="/map">탐험 시작</Button>
        <Button variant="secondary" disabled>
          📂 탐험 일지 불러오기 (준비 중)
        </Button>
      </div>

      <p className="max-w-md text-center text-sm text-stone-500">
        진도는 이 PC의 브라우저에만 저장돼요. 다른 PC로 옮기거나 기록이 지워질 수 있으니 수업이 끝나기 전에 꼭
        「탐험 일지 저장」을 눌러 주세요.
      </p>
    </main>
  )
}
