// 미션 1 지도 펼치기: 탐구 질문, 데이터 구조(행·열·자료형)
import { useState } from 'react'
import AiceNote from '../components/AiceNote.jsx'
import DataTable from '../components/DataTable.jsx'
import NoteBox from '../components/NoteBox.jsx'
import Quiz from '../components/Quiz.jsx'
import content from '../content/missions/m1.json'
import { isAnswered, isDone, setQuestion } from '../lib/progress.js'
import { useProgress } from '../state/ProgressContext.jsx'
import { useDataset } from '../state/useData.js'
import MissionRunner, { useSay } from './MissionRunner.jsx'

export default function Mission1() {
  const { progress, update } = useProgress()
  const { meta, rows } = useDataset()
  const [typeAnswers, setTypeAnswers] = useState({})
  const s = content.steps
  const q = content.quizzes
  const typesDone = content.columnTypes.items.every((it) => typeAnswers[it.column] === it.answer)

  // 행 수 질문: 정답은 실제 데이터로 계산 (PRD 3.4-2)
  const n = rows.length
  const rowOptions = [String(meta.columns.length), '20', String(n), String(n * 10)]

  return (
    <MissionRunner
      id={1}
      done={content.done}
      steps={[
        {
          title: s.guide.title,
          helper: s.guide.helper,
          canNext: Boolean(progress.question),
          blockedText: s.guide.blocked,
          content: (
            <div className="flex flex-col gap-3">
              <p className="text-lg font-semibold text-stone-800">🗺️ 우리 탐험대의 탐구 질문은?</p>
              {content.questions.map((text) => (
                <label
                  key={text}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl p-4 text-base ring-1 ${progress.question === text ? 'bg-emerald-50 ring-2 ring-emerald-500' : 'bg-white ring-stone-200 hover:ring-emerald-300'}`}
                >
                  <input type="radio" name="question" checked={progress.question === text} onChange={() => update(setQuestion, text)} className="h-5 w-5 accent-emerald-600" />
                  {text}
                </label>
              ))}
              <p className="text-sm text-stone-500">이 질문은 마지막 보고서의 첫 장에 들어가요.</p>
              <AiceNote cards={content.aice.cards} />
            </div>
          ),
        },
        {
          title: s.practice.title,
          helper: s.practice.helper,
          canNext: typesDone || isDone(progress, 1),
          blockedText: s.practice.blocked,
          content: (
            <div className="flex flex-col gap-3">
              <div className="max-h-48">
                <DataTable rows={rows} columns={meta.columns.map((c) => c.name)} maxRows={6} caption="급식 만족도 데이터 미리보기" />
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">
                <DataCard meta={meta} />
                <ColumnTypeGame answers={typeAnswers} setAnswers={setTypeAnswers} />
              </div>
            </div>
          ),
        },
        {
          title: s.quiz.title,
          helper: s.quiz.helper,
          canNext: isAnswered(progress, '1-rows') && isAnswered(progress, '1-grade') && isAnswered(progress, '1-aice'),
          blockedText: s.quiz.blocked,
          content: (
            <div className="flex flex-col gap-4">
              <Quiz id="1-rows" question={q.rows.question} options={rowOptions} answer={String(n)} hints={[q.rows.hints[0], q.rows.hints[1]]} explain={q.rows.explain} />
              <Quiz id="1-grade" question={q.grade.question} options={q.grade.options} answer={q.grade.answer} hints={q.grade.hints} explain={q.grade.explain} />
              <Quiz id="1-aice" tag="AICE" {...content.aice.quiz} />
            </div>
          ),
        },
        {
          title: s.note.title,
          helper: s.note.helper,
          content: <NoteBox missionId={1} prompt={content.note.prompt} placeholder={content.note.placeholder} />,
        },
      ]}
    />
  )
}

function DataCard({ meta }) {
  return (
    <section className="rounded-xl bg-sky-50 p-4 text-base ring-1 ring-sky-200" aria-label="데이터 설명 카드">
      <p className="font-bold text-sky-900">📇 {meta.title}</p>
      <p className="text-sm text-stone-700">출처: {meta.card.source}</p>
      <p className="text-sm text-stone-700">수집: {meta.card.method}</p>
      <p className="text-sm text-amber-800">주의: {meta.card.caution}</p>
    </section>
  )
}

function ColumnTypeGame({ answers, setAnswers }) {
  const say = useSay()
  const { options, items } = content.columnTypes
  const pick = (it, opt) => {
    setAnswers((a) => ({ ...a, [it.column]: opt }))
    say(opt === it.answer ? `맞아요! ${it.why}` : `음… 「${it.column}」은 ${opt}일까요? 값이 어떻게 생겼는지 표에서 확인해 봐요.`)
  }
  return (
    <div className="rounded-xl bg-stone-50 p-4 ring-1 ring-stone-200">
      <p className="mb-2 text-base font-semibold text-stone-800">🧩 열의 종류를 맞혀 보세요</p>
      <div className="flex flex-col gap-2">
        {items.map((it) => {
          const a = answers[it.column]
          return (
            <div key={it.column} className="flex items-center gap-2">
              <span className="w-20 shrink-0 text-sm font-semibold text-stone-700">{it.column}</span>
              {options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => pick(it, opt)}
                  className={
                    'rounded-lg px-3 py-1 text-sm ring-1 ' +
                    (a === opt ? (opt === it.answer ? 'bg-emerald-100 text-emerald-900 ring-emerald-400' : 'bg-rose-50 text-rose-800 ring-rose-300') : 'bg-white ring-stone-200 hover:ring-emerald-400')
                  }
                >
                  {opt}
                </button>
              ))}
              {a && <span className={`text-sm ${a === it.answer ? 'text-emerald-700' : 'text-rose-700'}`}>{a === it.answer ? '✓' : '✗'}</span>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
