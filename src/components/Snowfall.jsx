// 눈 내리는 효과: 캔버스 하나에 눈송이를 그린다 (외부 라이브러리 없음).
// 움직임 줄이기 설정(prefers-reduced-motion)이면 그리지 않는다.
import { useEffect, useRef } from 'react'

export default function Snowfall({ count = 90, className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let w = 0
    let h = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const resize = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const flake = (top) => ({
      x: Math.random() * w,
      y: top ? -10 : Math.random() * h,
      r: 1 + Math.random() * 3, // 크기
      speed: 0.4 + Math.random() * 1.1,
      drift: Math.random() * Math.PI * 2, // 좌우로 흔들리는 위상
      alpha: 0.5 + Math.random() * 0.5,
    })
    const flakes = Array.from({ length: count }, () => flake(false))

    let raf = 0
    let last = performance.now()
    const tick = (now) => {
      const dt = Math.min((now - last) / 16.7, 3) // 60fps 기준 배수
      last = now
      ctx.clearRect(0, 0, w, h)
      // 밝은 그림 위에서도 보이도록 눈송이에 옅은 푸른 그림자
      ctx.shadowColor = 'rgba(70, 110, 160, 0.55)'
      ctx.shadowBlur = 3
      for (const f of flakes) {
        f.drift += 0.01 * dt
        f.y += f.speed * dt
        f.x += Math.sin(f.drift) * 0.4 * dt
        if (f.y > h + 10) Object.assign(f, flake(true))
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,255,255,${f.alpha})`
        ctx.fill()
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [count])

  return <canvas ref={ref} className={`pointer-events-none h-full w-full ${className}`} aria-hidden="true" />
}
