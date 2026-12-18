import { useEffect, useState } from 'react'

// 화면 너비가 이보다 좁으면(스마트폰·세로 태블릿 등) 안내 화면을 보여 준다.
const MIN_WIDTH = 1024

function isNarrow() {
  return window.innerWidth < MIN_WIDTH
}

export default function UnsupportedDevice({ children }) {
  const [narrow, setNarrow] = useState(isNarrow)

  useEffect(() => {
    const onResize = () => setNarrow(isNarrow())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  if (!narrow) return children

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-amber-50 p-8 text-center">
      <p className="text-5xl" aria-hidden="true">💻</p>
      <h1 className="text-2xl font-bold text-stone-800">PC·크롬북에서 열어 주세요</h1>
      <p className="max-w-sm text-base text-stone-600">
        신일 데이터 탐험대는 넓은 가로 화면에서 쓰도록 만들었어요. 컴퓨터실 PC나 노트북·크롬북의 크롬 브라우저로 접속해
        주세요.
      </p>
    </main>
  )
}
