import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { levelOf, levelProgress } from '../lib/progress.js'
import { useProgress } from '../state/ProgressContext.jsx'
import Button from './Button.jsx'
import Modal from './Modal.jsx'
import MusicToggle from './MusicToggle.jsx'

// 모든 화면 위쪽 머리줄: 처음 화면 · 앱 이름(탐험 지도) / 배경음악 · 대원 정보·레벨·XP / 탐험 일지 저장 / 설정
export default function TopBar({ children }) {
  const { progress, saveJournal } = useProgress()

  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-stone-200 bg-white px-3 md:px-5">
      <div className="flex min-w-0 items-center gap-2 md:gap-3">
        <Link
          to="/"
          aria-label="처음 화면"
          className="shrink-0 rounded-lg px-2 py-1 text-sm font-semibold text-stone-600 ring-1 ring-stone-300 hover:bg-stone-100 focus-visible:outline-3 focus-visible:outline-emerald-500 md:px-2.5"
        >
          <span aria-hidden="true">🏠</span>
          <span className="hidden md:inline"> 처음 화면</span>
        </Link>
        <Link to="/map" aria-label="신일 데이터 탐험대 (탐험 지도)" className="flex min-w-0 items-center gap-2 text-lg font-bold text-emerald-800">
          <span aria-hidden="true">🧭</span>
          <span className="hidden truncate sm:inline">신일 데이터 탐험대</span>
          <span className="truncate text-base sm:hidden">탐험 지도</span>
        </Link>
      </div>
      <div className="flex shrink-0 items-center gap-1.5 md:gap-3">
        {children}
        <MusicToggle compact />
        {progress && (
          <>
            <LevelBadge progress={progress} />
            <Button variant="secondary" className="px-2 py-1 text-sm md:px-3" onClick={saveJournal} aria-label="탐험 일지 저장">
              💾<span className="hidden md:inline"> 탐험 일지 저장</span>
            </Button>
            <SettingsMenu />
          </>
        )}
      </div>
    </header>
  )
}

function LevelBadge({ progress }) {
  const { ratio, to } = levelProgress(progress)
  return (
    <div className="flex items-center gap-2 text-sm text-stone-600">
      <span className="hidden font-semibold text-stone-800 lg:inline">{progress.nickname}</span>
      <span className="hidden rounded-full bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800 sm:inline">{levelOf(progress)}</span>
      <span
        className="hidden h-2 w-24 overflow-hidden md:block rounded-full bg-stone-200"
        role="progressbar"
        aria-label="다음 레벨까지"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(ratio * 100)}
      >
        <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${Math.round(ratio * 100)}%` }} />
      </span>
      <span className="whitespace-nowrap">
        {progress.xp}
        {to ? ` / ${to}` : ''}XP
      </span>
    </div>
  )
}

// 설정: 이 PC의 탐험 기록 지우기 (PRD 5.2)
function SettingsMenu() {
  const { saveJournal, clearAll } = useProgress()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [confirm, setConfirm] = useState(false)

  const wipe = (saveFirst) => {
    if (saveFirst) saveJournal()
    clearAll()
    setConfirm(false)
    navigate('/')
  }

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="설정"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="rounded-lg px-2 py-1 text-lg hover:bg-stone-100 focus-visible:outline-3 focus-visible:outline-emerald-500"
      >
        ⚙️
      </button>
      {open && (
        <div className="absolute right-0 top-10 z-40 w-56 rounded-xl bg-white p-1 shadow-lg ring-1 ring-stone-200">
          <button
            type="button"
            className="w-full rounded-lg px-3 py-2 text-left text-sm text-rose-700 hover:bg-rose-50"
            onClick={() => {
              setOpen(false)
              setConfirm(true)
            }}
          >
            🗑️ 이 PC의 탐험 기록 지우기
          </button>
        </div>
      )}
      {confirm && (
        <Modal
          icon="🗑️"
          title="이 PC의 탐험 기록을 지울까요?"
          onClose={() => setConfirm(false)}
          actions={
            <>
              <Button onClick={() => wipe(true)}>💾 일지 저장 후 지우기</Button>
              <Button variant="secondary" onClick={() => wipe(false)}>
                저장 없이 지우기
              </Button>
              <Button variant="secondary" onClick={() => setConfirm(false)}>
                취소
              </Button>
            </>
          }
        >
          지운 기록은 되돌릴 수 없어요. 탐험 일지 파일로 저장해 두면 나중에 다시 불러올 수 있어요.
        </Modal>
      )}
    </div>
  )
}
