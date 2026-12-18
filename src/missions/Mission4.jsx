// 미션 4 지도 그리기: 차트 종류·축 고르기 → 저장 → 차트별 해석
import { useState } from 'react'
import AiceNote from '../components/AiceNote.jsx'
import Button from '../components/Button.jsx'
import ChartView from '../components/ChartView.jsx'
import Quiz from '../components/Quiz.jsx'
import content from '../content/missions/m4.json'
import { CHART_TYPES, axisOptions, chartTitle } from '../lib/charts.js'
import { isAnswered, removeChart, saveChart } from '../lib/progress.js'
import { useProgress } from '../state/ProgressContext.jsx'
import { useCleanData, useDataset } from '../state/useData.js'
import MissionRunner, { useSay } from './MissionRunner.jsx'

export default function Mission4() {
  const { progress } = useProgress()
  const s = content.steps
  const charts = progress.charts
  const notedCount = charts.filter((c) => c.note?.trim()).length
  const stale = progress.staleNotes.includes('4')

  return (
    <MissionRunner
      id={4}
      done={content.done}
      steps={[
        {
          title: s.guide.title,
          helper: s.guide.helper,
          content: (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {Object.values(CHART_TYPES).map((t) => (
                <div key={t.label} className="flex items-start gap-3 rounded-xl bg-stone-50 p-4 ring-1 ring-stone-200">
                  <span className="text-3xl" aria-hidden="true">
                    {t.icon}
                  </span>
                  <div>
                    <p className="text-lg font-bold text-stone-800">{t.label}</p>
                    <p className="text-base text-stone-600">{t.use}</p>
                  </div>
                </div>
              ))}
              <div className="sm:col-span-2">
                <AiceNote title="📘 AICE 개념 노트: 시험에 자주 나오는 그래프" cards={content.aice.cards} columns={3} />
              </div>
            </div>
          ),
        },
        {
          title: s.practice.title,
          helper: s.practice.helper,
          canNext: charts.length >= 2,
          blockedText: `${s.practice.blocked} (지금 ${charts.length}개)`,
          content: <ChartBuilder />,
        },
        {
          title: s.quiz.title,
          helper: s.quiz.helper,
          canNext: isAnswered(progress, '4-line') && isAnswered(progress, '4-aice'),
          blockedText: s.quiz.blocked,
          content: (
            <div className="flex flex-col gap-4">
              <Quiz id="4-line" {...content.quiz} />
              <Quiz id="4-aice" tag="AICE" {...content.aice.quiz} />
            </div>
          ),
        },
        {
          title: s.note.title,
          helper: s.note.helper,
          canNext: notedCount >= 2 && !stale,
          blockedText: stale ? '바뀐 데이터로 해석을 다시 확인하고 저장해 주세요' : s.note.blocked,
          content: <ChartNotes />,
        },
      ]}
    />
  )
}

function ChartBuilder() {
  const { meta } = useDataset()
  const { rows } = useCleanData()
  const { progress, update } = useProgress()
  const say = useSay()
  const [spec, setSpec] = useState({ type: 'bar', x: '메뉴 종류', y: '만족도' })
  const opts = axisOptions(spec.type, meta)
  const saved = progress.charts.find((c) => c.type === spec.type && c.x === spec.x && (c.y ?? '') === (spec.y ?? ''))

  const pickType = (type) => {
    const o = axisOptions(type, meta)
    const x = o.x.includes(spec.x) ? spec.x : type === 'scatter' ? '맛 점수' : o.x[0]
    const y = o.y.length ? (o.y.includes(spec.y) && spec.y !== x ? spec.y : o.y.find((c) => c !== x)) : null
    setSpec({ type, x, y })
    say(`${CHART_TYPES[type].label}는 ${CHART_TYPES[type].use} 좋아요.`)
  }
  const store = () => {
    update(saveChart, { ...spec, note: saved?.note ?? '' })
    say(`「${chartTitle(spec)}」 차트를 저장했어요! 📌`)
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:h-full md:grid-cols-[200px_minmax(0,1fr)]">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5" role="radiogroup" aria-label="차트 종류">
          {Object.entries(CHART_TYPES).map(([key, t]) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={spec.type === key}
              onClick={() => pickType(key)}
              className={`rounded-lg px-3 py-1.5 text-left text-base ring-1 ${spec.type === key ? 'bg-emerald-600 font-semibold text-white ring-emerald-600' : 'bg-white text-stone-700 ring-stone-200 hover:ring-emerald-400'}`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
        <AxisSelect label="X축" value={spec.x} options={opts.x} onChange={(x) => setSpec({ ...spec, x })} />
        {opts.y.length > 0 && <AxisSelect label="Y축" value={spec.y} options={opts.y.filter((c) => spec.type !== 'scatter' || c !== spec.x)} onChange={(y) => setSpec({ ...spec, y })} />}
        <Button onClick={store} disabled={Boolean(saved)}>
          {saved ? '✓ 저장한 차트' : '📌 차트 저장'}
        </Button>
        <p className="text-sm text-stone-500">저장한 차트 {progress.charts.length}개</p>
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <ChartView rows={rows} spec={spec} height={250} />
        <p className="text-sm text-stone-500">{content.tips[progress.charts.length % content.tips.length]}</p>
      </div>
    </div>
  )
}

function AxisSelect({ label, value, options, onChange }) {
  return (
    <label className="flex items-center gap-2 text-base">
      <span className="w-10 text-stone-600">{label}</span>
      <select value={value ?? ''} onChange={(e) => onChange(e.target.value)} className="flex-1 rounded-lg bg-white px-2 py-1 ring-1 ring-stone-300">
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  )
}

function ChartNotes() {
  const { progress, update } = useProgress()
  const { rows } = useCleanData()
  const stale = progress.staleNotes.includes('4')
  return (
    <div className="flex flex-col gap-4">
      {stale && (
        <p role="status" className="rounded-lg bg-amber-100 px-3 py-2 text-sm text-amber-900">
          ⚠️ 미션 2의 처리 방법이 바뀌어 차트가 다시 그려졌어요. 해석을 다시 확인하고 저장해 주세요.
        </p>
      )}
      {progress.charts.map((c, i) => (
        <ChartNote key={`${c.type}-${c.x}-${c.y}`} chart={c} rows={rows} onSave={(note) => update(saveChart, { ...c, note })} onRemove={() => update(removeChart, i)} />
      ))}
    </div>
  )
}

function ChartNote({ chart, rows, onSave, onRemove }) {
  const [text, setText] = useState(chart.note ?? '')
  const { progress } = useProgress()
  const stale = progress.staleNotes.includes('4')
  const dirty = text.trim() !== (chart.note ?? '')
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-xl bg-stone-50 p-3 ring-1 ring-stone-200">
      <ChartView rows={rows} spec={chart} height={150} />
      <div className="flex flex-col gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          maxLength={200}
          aria-label={`${chartTitle(chart)} 해석`}
          placeholder={content.notePlaceholder}
          className="w-full resize-none rounded-lg bg-white p-2 text-base ring-1 ring-stone-300 outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <div className="flex items-center gap-2">
          <Button className="px-3 py-1 text-sm" disabled={!text.trim() || (!dirty && !stale)} onClick={() => onSave(text.trim())}>
            {chart.note ? '고쳐서 저장' : '해석 저장'}
          </Button>
          {chart.note && !dirty && !stale && <span className="text-sm text-emerald-700">✓ 저장했어요</span>}
          <button type="button" onClick={onRemove} className="ml-auto text-sm text-stone-400 hover:text-rose-600">
            차트 빼기
          </button>
        </div>
      </div>
    </div>
  )
}
