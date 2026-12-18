// 미션 2 덤불 정리: 결측치·이상치·중복 찾기 → 처리 방법 선택 + 이유 (PRD 3, 3.4)
import { useMemo, useState } from 'react'
import AiceNote from '../components/AiceNote.jsx'
import Button from '../components/Button.jsx'
import DataTable from '../components/DataTable.jsx'
import Modal from '../components/Modal.jsx'
import Quiz from '../components/Quiz.jsx'
import content from '../content/missions/m2.json'
import { ACTIONS, ACTION_LABELS, detectIssues, findChoice, issueLabel, unresolvedIssues } from '../lib/preprocess.js'
import { isAnswered, preprocessChangeAffectsLater, setPreprocessChoice } from '../lib/progress.js'
import { useProgress } from '../state/ProgressContext.jsx'
import { useCleanData, useDataset } from '../state/useData.js'
import MissionRunner, { useSay } from './MissionRunner.jsx'

const TYPE = Object.fromEntries(content.types.map((t) => [t.issue, t]))

export default function Mission2() {
  const { progress } = useProgress()
  const { meta, rows } = useDataset()
  const issues = useMemo(() => detectIssues(rows, meta), [rows, meta])
  const left = unresolvedIssues(issues, progress.preprocess)
  const s = content.steps

  return (
    <MissionRunner
      id={2}
      done={content.done}
      steps={[
        {
          title: s.guide.title,
          helper: s.guide.helper,
          content: (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {content.types.map((t) => (
                <div key={t.issue} className="flex flex-col gap-2 rounded-xl bg-stone-50 p-4 ring-1 ring-stone-200">
                  <span className="text-3xl" aria-hidden="true">
                    {t.icon}
                  </span>
                  <span className="text-lg font-bold text-stone-800">{t.name}</span>
                  <span className="text-base text-stone-600">{t.text}</span>
                </div>
              ))}
              <p className="rounded-xl sm:col-span-3 bg-emerald-50 p-4 text-base text-stone-700">
                이 데이터에서 문제 <b>{issues.length}가지</b>를 찾았어요. 다음 단계에서 하나씩 처리 방법을 정해요.
              </p>
              <div className="sm:col-span-3">
                <AiceNote cards={content.aice.cards} />
              </div>
            </div>
          ),
        },
        {
          title: s.practice.title,
          helper: s.practice.helper,
          canNext: left.length === 0,
          blockedText: `${s.practice.blocked} (남은 문제 ${left.length}개)`,
          content: <IssueResolver issues={issues} rows={rows} meta={meta} />,
        },
        {
          title: s.quiz.title,
          helper: s.quiz.helper,
          canNext: isAnswered(progress, '2-median') && isAnswered(progress, '2-aice'),
          blockedText: s.quiz.blocked,
          content: (
            <div className="flex flex-col gap-4">
              <Quiz id="2-median" {...content.quiz} />
              <Quiz id="2-aice" tag="AICE" {...content.aice.quiz} />
            </div>
          ),
        },
        {
          title: s.note.title,
          helper: s.note.helper,
          content: <CleanSummary rows={rows} issues={issues} />,
        },
      ]}
    />
  )
}

function IssueResolver({ issues, rows, meta }) {
  const { progress, update } = useProgress()
  const say = useSay()
  const [selected, setSelected] = useState(0)
  const [pending, setPending] = useState(null) // 확인 창을 기다리는 처리 선택
  const issue = issues[selected]
  const choice = findChoice(progress.preprocess, issue)
  const resolved = (i) => !unresolvedIssues([i], progress.preprocess).length

  const select = (i) => {
    setSelected(i)
    say(content.hints[issues[i].issue])
  }

  const save = (next) => {
    const c = { issue: issue.issue, ...(issue.column ? { column: issue.column } : {}), action: choice?.action, reason: choice?.reason ?? '', ...next }
    if (preprocessChangeAffectsLater(progress, c)) setPending(c)
    else update(setPreprocessChoice, c)
  }

  // 문제 행 미리보기 (중복은 바로 앞의 똑같은 행도 함께)
  const preview = useMemo(() => {
    const ids = new Set(issue.rows)
    if (issue.issue === 'duplicate') issue.rows.forEach((r) => ids.add(r - 1))
    return [...ids].sort((a, b) => a - b).map((i) => ({ ...rows[i], _row: i }))
  }, [issue, rows])
  const mark = (row, col) => {
    if (!issue.rows.includes(row)) return undefined
    if (issue.issue === 'duplicate') return 'duplicate'
    return col === issue.column ? issue.issue : undefined
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:h-full md:grid-cols-[220px_minmax(0,1fr)]">
      <ul className="flex flex-col gap-1.5" aria-label="찾은 문제 목록">
        {issues.map((it, i) => (
          <li key={issueLabel(it)}>
            <button
              type="button"
              onClick={() => select(i)}
              aria-current={i === selected}
              className={
                'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm ring-1 ' +
                (i === selected ? 'bg-emerald-50 font-semibold text-emerald-900 ring-emerald-400' : 'bg-white text-stone-700 ring-stone-200 hover:ring-emerald-300')
              }
            >
              <span aria-hidden="true">{TYPE[it.issue].icon}</span>
              <span className="flex-1">{issueLabel(it)}</span>
              {resolved(it) ? <span className="text-emerald-600">✓</span> : <span className="text-stone-300">○</span>}
            </button>
          </li>
        ))}
      </ul>

      <div className="flex min-w-0 flex-col gap-3">
        <p className="text-base font-semibold text-stone-800">
          {TYPE[issue.issue].icon} {issueLabel(issue)}
        </p>
        <div className="max-h-36 overflow-auto">
          <DataTable rows={preview} columns={meta.columns.map((c) => c.name)} highlight={mark} maxRows={12} caption="문제가 있는 행" />
        </div>

        <div role="radiogroup" aria-label="처리 방법" className="flex flex-wrap gap-2">
          {ACTIONS[issue.issue].map((a) => (
            <button
              key={a}
              type="button"
              role="radio"
              aria-checked={choice?.action === a}
              onClick={() => save({ action: a })}
              title={content.actionHelp[a]}
              className={
                'rounded-lg px-3 py-1.5 text-base ring-1 ' +
                (choice?.action === a ? 'bg-emerald-600 font-semibold text-white ring-emerald-600' : 'bg-white text-stone-700 ring-stone-300 hover:ring-emerald-400')
              }
            >
              {ACTION_LABELS[a]}
            </button>
          ))}
          {choice?.action && <span className="self-center text-sm text-stone-500">{content.actionHelp[choice.action]}</span>}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="reason" className="text-sm font-semibold text-stone-700">
            왜 이렇게 처리했나요? (이유 1문장)
          </label>
          <div className="flex flex-wrap gap-1.5">
            {content.reasons[issue.issue].map((r) => (
              <button key={r} type="button" disabled={!choice?.action} onClick={() => save({ reason: r })} className="rounded-full bg-stone-100 px-3 py-1 text-sm text-stone-700 hover:bg-emerald-50 disabled:opacity-40">
                {r}
              </button>
            ))}
          </div>
          <input
            id="reason"
            value={choice?.reason ?? ''}
            disabled={!choice?.action}
            onChange={(e) => save({ reason: e.target.value })}
            maxLength={100}
            placeholder={choice?.action ? '위 예시를 누르거나 직접 적어 보세요' : '먼저 처리 방법을 골라 주세요'}
            className="rounded-lg bg-white px-3 py-2 text-base ring-1 ring-stone-300 outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-stone-50"
          />
        </div>
      </div>

      {pending && (
        <Modal
          icon="🔄"
          title="처리 방법을 바꿀까요?"
          onClose={() => setPending(null)}
          actions={
            <>
              <Button
                onClick={() => {
                  update(setPreprocessChoice, pending)
                  setPending(null)
                }}
              >
                바꾸기
              </Button>
              <Button variant="secondary" onClick={() => setPending(null)}>
                취소
              </Button>
            </>
          }
        >
          이후 미션의 통계·차트·모델이 다시 계산돼요. 써 둔 해석은 그대로 남지만, 「데이터가 바뀌었어요」 표시가 붙으니 다시 확인해 주세요.
        </Modal>
      )}
    </div>
  )
}

function CleanSummary({ rows, issues }) {
  const { rows: clean, log } = useCleanData()
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-center gap-6 rounded-2xl bg-emerald-50 p-5">
        <Stat label="정리 전" value={`${rows.length}행`} />
        <span className="text-3xl text-emerald-600" aria-hidden="true">
          →
        </span>
        <Stat label="정리 후" value={`${clean.length}행`} />
      </div>
      <table className="w-full text-base">
        <caption className="sr-only">처리 내용</caption>
        <thead className="text-left text-sm text-stone-500">
          <tr>
            <th className="py-1">문제</th>
            <th>처리</th>
            <th>결과</th>
          </tr>
        </thead>
        <tbody>
          {log.map((l, i) => (
            <tr key={i} className="border-t border-stone-100">
              <td className="py-1.5">{issueLabel(issues[i])}</td>
              <td>{ACTION_LABELS[l.action]}</td>
              <td className="text-stone-600">
                {l.action === 'drop' ? `${l.affected}행 삭제` : l.fill !== undefined ? `${l.fill}(으)로 채움` : '그대로 둠'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="text-center">
      <p className="text-sm text-stone-500">{label}</p>
      <p className="text-3xl font-bold text-stone-800">{value}</p>
    </div>
  )
}
