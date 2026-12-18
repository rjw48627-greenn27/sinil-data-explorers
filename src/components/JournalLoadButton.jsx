import { useRef, useState } from 'react'
import { JournalError, parseJournal } from '../lib/progress.js'
import Button from './Button.jsx'

// 「📂 탐험 일지 불러오기」 — 파일을 골라 검사한 뒤 onLoaded(진도)를 부른다 (PRD 5.3)
export default function JournalLoadButton({ onLoaded, variant = 'secondary', className = '' }) {
  const inputRef = useRef(null)
  const [error, setError] = useState('')

  async function onPick(e) {
    const file = e.target.files?.[0]
    e.target.value = '' // 같은 파일을 다시 골라도 동작하도록
    if (!file) return
    try {
      const p = parseJournal(await file.text())
      setError('')
      onLoaded(p)
    } catch (err) {
      setError(err instanceof JournalError ? err.message : '파일을 읽지 못했어요. 다시 시도해 주세요.')
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <Button variant={variant} className={className} onClick={() => inputRef.current?.click()}>
        📂 탐험 일지 불러오기
      </Button>
      <input ref={inputRef} type="file" accept=".json,application/json" className="hidden" onChange={onPick} />
      {error && (
        <p role="alert" className="max-w-xs rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}
    </div>
  )
}
