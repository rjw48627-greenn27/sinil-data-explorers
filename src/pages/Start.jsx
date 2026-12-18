import Button from '../components/Button.jsx'

// 시작 화면(히어로) — 배경: public/hero-school.webp (Google Flow로 생성, 1600×900)
// 이미지 가운데 위쪽 하늘이 비어 있어 제목·버튼을 그 자리에 둔다.
// 이어하기/새 탐험, 탐험 일지 불러오기는 3단계에서 연결
export default function Start() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center overflow-hidden bg-amber-50 bg-[url(/hero-school.webp)] bg-cover bg-bottom px-8">
      {/* 위쪽을 살짝 밝게 해 글씨가 잘 읽히도록 */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/60 via-white/10 to-transparent" aria-hidden="true" />

      <div className="relative mt-[10vh] flex flex-col items-center gap-7 text-center">
        <div>
          <p className="text-lg font-semibold tracking-wide text-emerald-700">데이터 분석 6단계 미션</p>
          <h1 className="mt-2 text-5xl font-extrabold text-emerald-900 drop-shadow-[0_2px_6px_rgba(255,255,255,0.9)]">
            신일 데이터 탐험대
          </h1>
          <p className="mt-3 text-lg text-stone-700">코딩 없이 클릭만으로, 데이터 속 숨은 이야기를 찾아 떠나요.</p>
        </div>

        <div className="flex gap-3">
          <Button to="/map" className="px-7 py-3 text-lg shadow-lg">
            탐험 시작
          </Button>
          <Button variant="secondary" disabled className="py-3 shadow-lg">
            📂 탐험 일지 불러오기 (준비 중)
          </Button>
        </div>
      </div>

      <p className="relative mt-auto mb-6 max-w-xl rounded-full bg-white/85 px-5 py-2 text-center text-sm text-stone-600 shadow-sm">
        진도는 이 PC의 브라우저에만 저장돼요. 수업이 끝나기 전에 꼭 「탐험 일지 저장」을 눌러 주세요.
      </p>
    </main>
  )
}
