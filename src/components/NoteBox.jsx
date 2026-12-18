// 해석 기록: 학생이 쓴 문장은 보고서(미션 6)로 모인다
import { useState } from 'react'
import { saveNote } from '../lib/progress.js'
import { useProgress } from '../state/ProgressContext.jsx'
import Button from './Button.jsx'

export default function NoteBox({ missionId, prompt, placeholder, examples = [] }) {
  const { progress, update } = useProgress()
  const saved = progress.notes[String(missionId)] ?? ''
  const [text, setText] = useState(saved)
  const stale = progress.staleNotes.includes(String(missionId))
  const dirty = text.trim() !== saved

  return (
    <div className="flex flex-col gap-3">
      <label className="text-base font-semibold text-stone-800" htmlFor={`note-${missionId}`}>
        ✍️ {prompt}
      </label>
      {stale && (
        <p role="status" className="rounded-lg bg-amber-100 px-3 py-2 text-sm text-amber-900">
          ⚠️ 미션 2의 처리 방법이 바뀌어 데이터가 바뀌었어요. 해석을 다시 확인하고 저장해 주세요.
        </p>
      )}
      <textarea
        id={`note-${missionId}`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        maxLength={300}
        placeholder={placeholder}
        className="w-full resize-none rounded-xl bg-white p-3 text-base ring-1 ring-stone-300 outline-none focus:ring-2 focus:ring-emerald-500"
      />
      {examples.length > 0 && (
        <p className="text-sm text-stone-500">
          예: {examples.map((e) => `「${e}」`).join(' ')}
        </p>
      )}
      <div className="flex items-center gap-3">
        <Button onClick={() => update(saveNote, missionId, text.trim())} disabled={!text.trim() || (!dirty && !stale)}>
          {saved ? '고쳐서 저장' : '저장 (+20XP)'}
        </Button>
        {saved && !dirty && !stale && <span className="text-sm text-emerald-700">✓ 저장했어요</span>}
      </div>
    </div>
  )
}
