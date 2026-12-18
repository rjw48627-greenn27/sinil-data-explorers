// 도우미 캐릭터 2인 (PRD 3.2): 탐험 대장 신일카이사르(선생님 아바타) + 미션 도우미 마스코트
// 이미지는 public/characters/ 에 있다. 파일이 없거나 못 불러오면 이모지로 대신 보여 준다.
import { useState } from 'react'

const CHARACTERS = {
  captain: { name: '탐험 대장 신일카이사르', src: '/characters/captain.png', fallback: '🏌️', bg: 'bg-sky-100' },
  guide: { name: '미션 도우미', src: '/characters/guide.png', fallback: '🧭', bg: 'bg-amber-100' },
}

/** 동그란 틀 안의 캐릭터 얼굴. size는 px */
export default function Character({ who, size = 64, className = '', decorative = false }) {
  const c = CHARACTERS[who]
  const [broken, setBroken] = useState(false)
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ring-2 ring-white shadow-sm ${c.bg} ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.5 }}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : c.name}
      aria-hidden={decorative || undefined}
    >
      {broken ? c.fallback : <img src={c.src} alt="" width={size} height={size} className="h-full w-full object-cover" onError={() => setBroken(true)} draggable={false} />}
    </span>
  )
}
