// 미션 3 지형 정찰: 통계 카드, 그룹별 비교, 상관 순위 (정리된 데이터 기준)
import { useState } from 'react'
import AiceNote from '../components/AiceNote.jsx'
import NoteBox from '../components/NoteBox.jsx'
import Quiz from '../components/Quiz.jsx'
import content from '../content/missions/m3.json'
import { categoryColumns, numericColumns } from '../lib/dataset.js'
import { isAnswered, isDone } from '../lib/progress.js'
import { correlation, correlationRanking, describeCorrelation, groupMeans, summarize } from '../lib/stats.js'
import { useProgress } from '../state/ProgressContext.jsx'
import { useCleanData, useDataset } from '../state/useData.js'
import MissionRunner, { useSay } from './MissionRunner.jsx'

const TARGET = '만족도'

export default function Mission3() {
  const { progress } = useProgress()
  const { meta } = useDataset()
  const { rows } = useCleanData()
  const [visited, setVisited] = useState(new Set(['card']))
  const s = content.steps
  const q = content.quizzes

  // 확인 질문 정답은 학생의 정리된 데이터로 계산 (PRD 3.4-2)
  const nums = numericColumns(meta)
  const top = correlationRanking(rows, TARGET, nums)[0]?.column
  const grades = groupMeans(rows, '학년', TARGET).map((g) => g.mean)
  const gradeAnswer = Math.max(...grades) - Math.min(...grades) < 0.3 ? q.grade.options[1] : q.grade.options[0]
  const noteOk = Boolean(progress.notes['3']) && !progress.staleNotes.includes('3')

  return (
    <MissionRunner
      id={3}
      done={content.done}
      steps={[
        {
          title: s.guide.title,
          helper: s.guide.helper,
          content: (
            <div className="flex flex-col gap-3">
              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {content.terms.map((t) => (
                  <div key={t.name} className="rounded-xl bg-stone-50 p-3 ring-1 ring-stone-200">
                    <dt className="text-base font-bold text-stone-800">{t.name}</dt>
                    <dd className="text-sm text-stone-600">{t.text}</dd>
                  </div>
                ))}
              </dl>
              <AiceNote cards={content.aice.cards} />
            </div>
          ),
        },
        {
          title: s.practice.title,
          helper: s.practice.helper,
          canNext: visited.size === 3 || isDone(progress, 3),
          blockedText: s.practice.blocked,
          content: <Scout rows={rows} meta={meta} onVisit={(t) => setVisited((v) => new Set([...v, t]))} />,
        },
        {
          title: s.quiz.title,
          helper: s.quiz.helper,
          canNext: isAnswered(progress, '3-top') && isAnswered(progress, '3-grade') && isAnswered(progress, '3-aice'),
          blockedText: s.quiz.blocked,
          content: (
            <div className="flex flex-col gap-4">
              <Quiz id="3-top" question={q.top.question} options={nums.filter((c) => c !== TARGET)} answer={top} hints={q.top.hints} explain={q.top.explain} />
              <Quiz id="3-grade" question={q.grade.question} options={q.grade.options} answer={gradeAnswer} hints={q.grade.hints} explain={q.grade.explain} />
              <Quiz id="3-aice" tag="AICE" {...content.aice.quiz} />
            </div>
          ),
        },
        {
          title: s.note.title,
          helper: s.note.helper,
          canNext: noteOk,
          blockedText: s.note.blocked,
          content: <NoteBox missionId={3} {...content.note} />,
        },
      ]}
    />
  )
}

function Scout({ rows, meta, onVisit }) {
  const [tab, setTab] = useState('card')
  const open = (t) => {
    setTab(t)
    onVisit(t)
  }
  return (
    <div className="flex flex-col gap-3">
      <div role="tablist" className="flex gap-2">
        {Object.entries(content.tabs).map(([key, label]) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={tab === key}
            onClick={() => open(key)}
            className={`rounded-lg px-4 py-1.5 text-base ${tab === key ? 'bg-emerald-600 font-semibold text-white' : 'bg-stone-100 text-stone-700 hover:bg-emerald-50'}`}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 'card' && <StatCards rows={rows} meta={meta} />}
      {tab === 'group' && <GroupCompare rows={rows} meta={meta} />}
      {tab === 'corr' && <CorrRanking rows={rows} meta={meta} />}
    </div>
  )
}

function Select({ label, value, options, onChange }) {
  return (
    <label className="flex items-center gap-2 text-base">
      <span className="text-stone-600">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="rounded-lg bg-white px-2 py-1 ring-1 ring-stone-300">
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  )
}

function StatCards({ rows, meta }) {
  const say = useSay()
  const [col, setCol] = useState(TARGET)
  const s = summarize(rows, col)
  const items = [
    ['평균', s.mean],
    ['중앙값', s.median],
    ['최솟값', s.min],
    ['최댓값', s.max],
    ['표준편차', s.std],
    ['값의 개수', s.count],
  ]
  const change = (c) => {
    setCol(c)
    const n = summarize(rows, c)
    if (Math.abs(n.mean - n.median) >= 0.3) say(`「${c}」은 평균(${n.mean})과 중앙값(${n.median})이 꽤 달라요. 튀는 값이 남아 있는 건 아닐까요?`)
  }
  return (
    <div className="flex flex-col gap-3">
      <Select label="열 고르기" value={col} options={numericColumns(meta)} onChange={change} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {items.map(([k, v]) => (
          <div key={k} className="rounded-xl bg-emerald-50 p-3 text-center">
            <p className="text-sm text-stone-500">{k}</p>
            <p className="text-2xl font-bold text-stone-800">{v ?? '-'}</p>
          </div>
        ))}
      </div>
      {s.missing > 0 && <p className="text-sm text-amber-800">빈칸 {s.missing}개는 빼고 계산했어요.</p>}
    </div>
  )
}

function Bars({ items, max, format = (v) => v }) {
  return (
    <ul className="flex flex-col gap-1.5">
      {items.map((it) => (
        <li key={it.label} className="grid grid-cols-[110px_minmax(0,1fr)_120px] items-center gap-2 text-base">
          <span className="truncate text-stone-700">{it.label}</span>
          <span className="h-5 rounded bg-stone-100">
            <span className={`block h-full rounded ${it.value < 0 ? 'bg-rose-400' : 'bg-emerald-500'}`} style={{ width: `${Math.min(100, (Math.abs(it.value) / max) * 100)}%` }} />
          </span>
          <span className="text-sm text-stone-600">{format(it.value, it)}</span>
        </li>
      ))}
    </ul>
  )
}

function GroupCompare({ rows, meta }) {
  const [group, setGroup] = useState('메뉴 종류')
  const [mode, setMode] = useState('평균 비교')
  const [picked, setCol] = useState(TARGET)
  const nums = numericColumns(meta)
  // 상관 보기에서는 만족도 자신과의 상관이 의미 없으므로 온도 점수로 바꿔 보여 준다
  const col = mode !== '평균 비교' && picked === TARGET ? '온도 점수' : picked
  const groups = groupMeans(rows, group, TARGET).map((g) => g.group)

  const items =
    mode === '평균 비교'
      ? groupMeans(rows, group, col).map((g) => ({ label: g.group, value: g.mean, count: g.count }))
      : groups.map((g) => ({ label: g, value: correlation(rows.filter((r) => r[group] === g), col, TARGET) ?? 0 }))
  const max = mode === '평균 비교' ? 5 : 1

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-4">
        <Select label="무리 나누기" value={group} options={categoryColumns(meta)} onChange={setGroup} />
        <Select label="보기" value={mode} options={['평균 비교', '만족도와의 상관']} onChange={setMode} />
        <Select label="열" value={col} options={mode === '평균 비교' ? nums : nums.filter((c) => c !== TARGET)} onChange={setCol} />
      </div>
      <p className="text-sm text-stone-500">
        {mode === '평균 비교' ? `${group}별 「${col}」 평균` : `${group}별로 「${col}」와 만족도가 함께 움직이는 정도(상관계수)`}
      </p>
      <Bars items={items} max={max} format={(v, it) => (mode === '평균 비교' ? `${v}점 (${it.count}명)` : `${v} · ${describeCorrelation(v)}`)} />
    </div>
  )
}

function CorrRanking({ rows, meta }) {
  const rank = correlationRanking(rows, TARGET, numericColumns(meta))
  return (
    <div className="flex flex-col gap-3">
      <p className="text-base text-stone-700">만족도와 함께 움직이는 정도가 큰 순서예요.</p>
      <Bars items={rank.map((r) => ({ label: r.column, value: r.r }))} max={1} format={(v) => `${v} · ${describeCorrelation(v)}`} />
      <p className="text-sm text-stone-500">상관계수: 1에 가까우면 같이 커지고, 0에 가까우면 관계가 거의 없어요. 상관이 크다고 원인이라는 뜻은 아니에요!</p>
    </div>
  )
}
