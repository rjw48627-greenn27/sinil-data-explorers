// 확인 질문 + 힌트 3단계 (PRD 3.3)
// ① 방향 제시 → ② 구체적 단서 → ③ 정답과 해설. 힌트는 도우미 말풍선으로 말한다.
// XP: 첫 시도 정답만 (progress.recordAnswer)
import { useState } from 'react'
import { useSay } from '../missions/MissionRunner.jsx'
import { addHintUse, isAnswered, recordAnswer } from '../lib/progress.js'
import { useProgress } from '../state/ProgressContext.jsx'

export default function Quiz({ id, question, options, answer, hints = [], explain, tag }) {
  const { progress, update } = useProgress()
  const say = useSay()
  const [picked, setPicked] = useState(null)
  const [hintLevel, setHintLevel] = useState(0)
  const finished = isAnswered(progress, id)
  const revealed = progress.answered[id] === 'revealed'

  const choose = (opt) => {
    if (finished) return
    setPicked(opt)
    if (opt === answer) {
      const firstTry = progress.answered[id] === undefined
      update(recordAnswer, id, 'correct')
      say(`${firstTry ? '정답! +10XP 🎉 ' : '정답이에요! '}${explain ?? ''}`)
    } else {
      update(recordAnswer, id, 'wrong')
      say('앗, 다시 생각해 볼까요? 막히면 「💡 힌트」를 눌러 봐요.')
    }
  }

  const hint = () => {
    const level = Math.min(hintLevel + 1, 3)
    setHintLevel(level)
    update(addHintUse)
    if (level === 3) {
      update(recordAnswer, id, 'revealed')
      say(`정답은 「${answer}」예요. ${explain ?? ''}`)
    } else {
      say(`💡 힌트 ${level}: ${hints[level - 1] ?? '문제를 천천히 다시 읽어 봐요.'}`)
    }
  }

  return (
    <fieldset className="rounded-xl bg-stone-50 p-4 ring-1 ring-stone-200">
      <legend className="sr-only">확인 질문</legend>
      <p className="mb-3 text-base font-semibold text-stone-800">
        {tag && <span className="mr-2 rounded-full bg-indigo-100 px-2 py-0.5 text-sm font-bold text-indigo-800">{tag}</span>}❓ {question}
      </p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {options.map((opt) => {
          const isAnswer = opt === answer
          const showCorrect = finished && isAnswer
          const wrongPick = picked === opt && !isAnswer
          return (
            <button
              key={opt}
              type="button"
              onClick={() => choose(opt)}
              disabled={finished && !isAnswer}
              className={
                'rounded-lg px-3 py-2 text-left text-base ring-1 transition ' +
                (showCorrect
                  ? 'bg-emerald-100 font-semibold text-emerald-900 ring-emerald-400'
                  : wrongPick
                    ? 'bg-rose-50 text-rose-800 ring-rose-300'
                    : 'bg-white text-stone-700 ring-stone-200 hover:ring-emerald-400 disabled:opacity-50')
              }
            >
              {showCorrect ? '✓ ' : wrongPick ? '✗ ' : ''}
              {opt}
            </button>
          )
        })}
      </div>
      <div className="mt-3 flex items-center justify-between text-sm">
        {finished ? (
          <span className="text-emerald-700">{revealed ? '힌트로 정답을 확인했어요.' : '해결했어요!'}</span>
        ) : (
          <span className="text-stone-500">답을 골라 보세요.</span>
        )}
        {!finished && (
          <button type="button" onClick={hint} className="rounded-lg px-2 py-1 text-amber-700 hover:bg-amber-50">
            💡 힌트 {hintLevel > 0 ? `(${hintLevel}/3)` : ''}
          </button>
        )}
      </div>
    </fieldset>
  )
}
