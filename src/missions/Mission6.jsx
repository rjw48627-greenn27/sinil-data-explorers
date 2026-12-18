// 미션 6 탐험 보고서: 기록 확인 → 확인 질문 → 결론·한계 쓰기 → 보고서 PDF 저장 (PRD 5.5)
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import Button from '../components/Button.jsx'
import Quiz from '../components/Quiz.jsx'
import content from '../content/missions/m6.json'
import { detectIssues, unresolvedIssues } from '../lib/preprocess.js'
import { isAnswered, setConclusion } from '../lib/progress.js'
import { useProgress } from '../state/ProgressContext.jsx'
import { useDataset } from '../state/useData.js'
import MissionRunner from './MissionRunner.jsx'

export default function Mission6() {
  const { progress } = useProgress()
  const s = content.steps
  const hasConclusion = Boolean(progress.conclusion && progress.limitation)

  return (
    <MissionRunner
      id={6}
      done={content.done}
      // 보고서 화면에서 돌아오면 「보고서 저장」 단계부터
      initialStep={hasConclusion && isAnswered(progress, '6-cause') ? 3 : 0}
      steps={[
        { title: s.collect.title, helper: s.collect.helper, content: <RecordCheck /> },
        {
          title: s.quiz.title,
          helper: s.quiz.helper,
          canNext: isAnswered(progress, '6-cause'),
          blockedText: s.quiz.blocked,
          content: <Quiz id="6-cause" {...content.quiz} />,
        },
        {
          title: s.conclusion.title,
          helper: s.conclusion.helper,
          canNext: hasConclusion,
          blockedText: s.conclusion.blocked,
          content: <ConclusionBox />,
        },
        {
          title: s.export.title,
          helper: s.export.helper,
          canNext: Boolean(progress.reportSavedAt),
          blockedText: s.export.blocked,
          content: <ExportStep />,
        },
      ]}
    />
  )
}

function RecordCheck() {
  const { progress } = useProgress()
  const { rows, meta } = useDataset()
  const issues = useMemo(() => detectIssues(rows, meta), [rows, meta])
  const notedCharts = progress.charts.filter((c) => c.note?.trim()).length

  const status = {
    1: progress.question ? `「${progress.question}」` : null,
    2: unresolvedIssues(issues, progress.preprocess).length === 0 ? `문제 ${issues.length}가지 처리 완료` : null,
    3: progress.notes['3'] ? `「${progress.notes['3']}」` : null,
    4: notedCharts ? `차트 ${progress.charts.length}개, 해석 ${notedCharts}개` : null,
    5: progress.model && progress.notes['5'] ? `단서 ${progress.model.features.join(', ')}` : null,
  }

  return (
    <ul className="flex flex-col gap-2">
      {content.records.map((r) => {
        const stale = progress.staleNotes.includes(String(r.mission))
        const ok = Boolean(status[r.mission])
        return (
          <li key={r.mission} className={`flex items-center gap-3 rounded-xl p-3 ring-1 ${stale ? 'bg-amber-50 ring-amber-300' : ok ? 'bg-white ring-stone-200' : 'bg-stone-50 ring-stone-200'}`}>
            <span className="text-xl" aria-hidden="true">
              {stale ? '⚠️' : ok ? '✅' : '⬜'}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-base font-semibold text-stone-800">
                미션 {r.mission} · {r.name}
              </p>
              <p className="truncate text-sm text-stone-600">{status[r.mission] ?? '아직 기록이 없어요 (보고서에 빈칸으로 들어가요)'}</p>
            </div>
            {stale && (
              <Link to={`/mission/${r.mission}`} className="shrink-0 rounded-lg bg-amber-200 px-3 py-1 text-sm font-semibold text-amber-900 hover:bg-amber-300">
                데이터가 바뀌었어요 · 다시 확인 →
              </Link>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function ConclusionBox() {
  const { progress, update } = useProgress()
  const c = content.conclusion
  const [text, setText] = useState(progress.conclusion)
  const [limit, setLimit] = useState(progress.limitation)
  const dirty = text.trim() !== progress.conclusion || limit.trim() !== progress.limitation
  const field = 'w-full resize-none rounded-xl bg-white p-3 text-base ring-1 ring-stone-300 outline-none focus:ring-2 focus:ring-emerald-500'

  return (
    <div className="flex flex-col gap-3">
      {progress.question && (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-base text-emerald-900">
          🔎 나의 탐구 질문: <b>{progress.question}</b>
        </p>
      )}
      <label htmlFor="conclusion" className="text-base font-semibold text-stone-800">
        ✍️ {c.prompt}
      </label>
      <textarea id="conclusion" rows={3} maxLength={300} value={text} onChange={(e) => setText(e.target.value)} placeholder={c.placeholder} className={field} />
      <label htmlFor="limitation" className="text-base font-semibold text-stone-800">
        🧐 {c.limitPrompt}
      </label>
      <textarea id="limitation" rows={2} maxLength={200} value={limit} onChange={(e) => setLimit(e.target.value)} placeholder={c.limitPlaceholder} className={field} />
      <div className="flex items-center gap-3">
        <Button disabled={!text.trim() || !limit.trim() || !dirty} onClick={() => update(setConclusion, { conclusion: text.trim(), limitation: limit.trim() })}>
          {progress.conclusion ? '고쳐서 저장' : '저장 (+20XP)'}
        </Button>
        {progress.conclusion && !dirty && <span className="text-sm text-emerald-700">✓ 저장했어요</span>}
      </div>
    </div>
  )
}

function ExportStep() {
  const { progress } = useProgress()
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 text-center">
      <span className="text-6xl" aria-hidden="true">
        📄
      </span>
      <p className="max-w-lg text-lg text-stone-700">
        보고서 화면에서 첫 장에 <b>학번과 이름</b>을 적고 <b>「PDF 저장」</b>을 눌러요.
        <br />
        저장한 PDF는 구글 클래스룸 등 선생님이 알려 준 곳에 올려 주세요.
      </p>
      <Button to="/report">{progress.reportSavedAt ? '📄 보고서 다시 보기' : '📄 보고서 미리보기·PDF 저장'}</Button>
      {progress.reportSavedAt ? (
        <p className="rounded-lg bg-emerald-50 px-4 py-2 text-base text-emerald-800">✓ 보고서 PDF를 저장했어요. 「다음 →」을 눌러 미션을 완료하세요!</p>
      ) : (
        <p className="text-sm text-stone-500">🔒 학번·이름은 보고서 화면에서만 쓰이고, 이 PC에도 탐험 일지에도 저장되지 않아요.</p>
      )}
    </div>
  )
}
