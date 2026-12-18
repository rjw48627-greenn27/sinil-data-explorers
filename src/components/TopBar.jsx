import { Link } from 'react-router'

// 모든 화면 위쪽에 붙는 얇은 머리줄 (앱 이름 + 오른쪽 슬롯)
export default function TopBar({ children }) {
  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-stone-200 bg-white px-5">
      <Link to="/map" className="flex items-center gap-2 text-lg font-bold text-emerald-800">
        <span aria-hidden="true">🧭</span> 신일 데이터 탐험대
      </Link>
      <div className="flex items-center gap-3">{children}</div>
    </header>
  )
}
