// 시작 화면 배경 슬라이드쇼: 여러 장이 천천히 확대·이동하며(켄 번스 효과) 서로 겹쳐 바뀐다.
// 이미지 목록은 SLIDES만 고치면 된다 (public/hero/ 폴더).
import { useEffect, useState } from 'react'

const SLIDES = [
  { src: '/hero/winter-1.jpg', alt: '눈 덮인 신일 학교 운동장' },
  { src: '/hero/winter-2.jpg', alt: '눈 덮인 언덕에 펼쳐진 데이터 보물지도' },
  { src: '/hero/winter-3.jpg', alt: '눈 내리는 밤하늘에 그래프 별자리' },
  { src: '/hero/winter-4.jpg', alt: '창밖에 눈이 내리는 교실에서 데이터를 분석하는 모습' },
]
const INTERVAL = 7000 // 한 장을 보여 주는 시간(ms)

export default function HeroSlideshow({ slides = SLIDES }) {
  const [{ index, prev }, setState] = useState({ index: 0, prev: -1 })
  // 사라지는 그림(prev)도 움직임을 이어 가야 바뀌는 순간 튀지 않는다
  const setIndex = (next) => setState((s) => {
    const i = typeof next === 'function' ? next(s.index) : next
    return i === s.index ? s : { index: i, prev: s.index }
  })

  useEffect(() => {
    if (slides.length < 2) return
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), INTERVAL)
    return () => clearInterval(id)
  }, [slides.length, index]) // 점을 눌러 바꾸면 타이머를 다시 시작

  return (
    <>
      <div className="absolute inset-0 overflow-hidden bg-sky-100" aria-hidden="true">
        {slides.map((s, i) => (
          <img
            key={s.src}
            src={s.src}
            alt=""
            loading={i === 0 ? 'eager' : 'lazy'}
            className={`hero-slide absolute inset-0 h-full w-full object-cover object-bottom transition-opacity duration-[1800ms] ease-in-out ${i === index ? 'opacity-100' : 'opacity-0'} ${i === index || i === prev ? 'hero-moving' : ''} ${i % 2 ? 'hero-pan-left' : 'hero-pan-right'}`}
          />
        ))}
      </div>
      <div className="absolute top-5 left-4 z-10 flex gap-2 md:left-6" role="group" aria-label="배경 그림 고르기">
        {slides.map((s, i) => (
          <button
            key={s.src}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`${i + 1}번째 그림: ${s.alt}`}
            aria-current={i === index}
            className={`h-2.5 rounded-full shadow ring-1 ring-white/70 transition-all ${i === index ? 'w-7 bg-white' : 'w-2.5 bg-white/50 hover:bg-white/80'}`}
          />
        ))}
      </div>
    </>
  )
}
