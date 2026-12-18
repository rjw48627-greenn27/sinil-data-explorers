// 미션 5 미래 망원경: 특성 고르기 → 선형회귀 학습(고정 시드) → MAE·가중치 → 새 값 예측해 보기
import { useMemo, useState } from 'react'
import AiceNote from '../components/AiceNote.jsx'
import Button from '../components/Button.jsx'
import NoteBox from '../components/NoteBox.jsx'
import Quiz from '../components/Quiz.jsx'
import content from '../content/missions/m5.json'
import { DEFAULT_SEED, trainRegression } from '../lib/ml.js'
import { isAnswered, setModel } from '../lib/progress.js'
import { useProgress } from '../state/ProgressContext.jsx'
import { useCleanData } from '../state/useData.js'
import MissionRunner, { useSay } from './MissionRunner.jsx'

export default function Mission5() {
  const { progress } = useProgress()
  const s = content.steps
  const noteOk = Boolean(progress.notes['5']) && !progress.staleNotes.includes('5')

  return (
    <MissionRunner
      id={5}
      done={content.done}
      steps={[
        {
          title: s.guide.title,
          helper: s.guide.helper,
          content: (
            <div className="flex flex-col gap-3">
              {content.principles.map((p) => (
                <div key={p.name} className="flex items-start gap-3 rounded-xl bg-stone-50 p-4 ring-1 ring-stone-200">
                  <span className="text-3xl" aria-hidden="true">
                    {p.icon}
                  </span>
                  <div>
                    <p className="text-lg font-bold text-stone-800">{p.name}</p>
                    <p className="text-base text-stone-600">{p.text}</p>
                  </div>
                </div>
              ))}
              <AiceNote cards={content.aice.cards} />
            </div>
          ),
        },
        {
          title: s.practice.title,
          helper: s.practice.helper,
          canNext: Boolean(progress.model),
          blockedText: s.practice.blocked,
          content: <ModelLab />,
        },
        {
          title: s.quiz.title,
          helper: s.quiz.helper,
          canNext: isAnswered(progress, '5-mae') && isAnswered(progress, '5-aice'),
          blockedText: s.quiz.blocked,
          content: (
            <div className="flex flex-col gap-4">
              <Quiz id="5-mae" {...content.quiz} />
              <Quiz id="5-aice" tag="AICE" {...content.aice.quiz} />
            </div>
          ),
        },
        {
          title: s.note.title,
          helper: s.note.helper,
          canNext: noteOk,
          blockedText: s.note.blocked,
          content: (
            <div className="flex flex-col gap-4">
              <ModelSummary />
              <NoteBox missionId={5} {...content.note} />
            </div>
          ),
        },
      ]}
    />
  )
}

/** 저장된 모델 설정 + 지금의 정리된 데이터로 결과를 다시 계산 (PRD 3.4) */
function useModelResult() {
  const { progress } = useProgress()
  const { rows } = useCleanData()
  const model = progress.model
  return useMemo(() => (model ? trainRegression(rows, model) : null), [rows, model])
}

function ModelLab() {
  const { progress, update } = useProgress()
  const say = useSay()
  const [features, setFeatures] = useState(progress.model?.features ?? [])
  const result = useModelResult()
  const changed = progress.model && features.join() !== progress.model.features.join()

  const toggle = (f) => setFeatures((fs) => (fs.includes(f) ? fs.filter((x) => x !== f) : content.features.filter((x) => fs.includes(x) || x === f)))
  const train = () => {
    update(setModel, { target: content.target, features, seed: DEFAULT_SEED })
    say('모델이 학습을 마쳤어요! 오차(MAE)가 얼마인지 확인해 봐요. 단서를 바꿔 다시 학습해 봐도 좋아요.')
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:h-full md:grid-cols-[220px_minmax(0,1fr)]">
      <div className="flex flex-col gap-3">
        <div className="rounded-xl bg-amber-50 p-3">
          <p className="text-sm text-stone-500">🎯 예측할 값(목표)</p>
          <p className="text-lg font-bold text-stone-800">{content.target}</p>
        </div>
        <fieldset className="flex flex-col gap-1.5 rounded-xl bg-stone-50 p-3 ring-1 ring-stone-200">
          <legend className="px-1 text-sm text-stone-500">🔎 예측에 쓸 단서(특성)</legend>
          {content.features.map((f) => (
            <label key={f} className="flex items-center gap-2 text-base">
              <input type="checkbox" checked={features.includes(f)} onChange={() => toggle(f)} className="h-5 w-5 accent-emerald-600" />
              {f}
            </label>
          ))}
        </fieldset>
        <Button onClick={train} disabled={!features.length}>
          🔭 {progress.model ? '다시 학습' : '모델 학습'}
        </Button>
        {changed && <p className="text-sm text-amber-700">단서를 바꿨어요. 「다시 학습」을 눌러 주세요.</p>}
      </div>
      <div className="min-w-0">{result ? <ModelResult r={result} /> : <p className="flex h-full items-center justify-center text-stone-400">단서를 고르고 「모델 학습」을 눌러 보세요.</p>}</div>
    </div>
  )
}

function ModelResult({ r }) {
  const maxW = Math.max(...Object.values(r.coefficients).map(Math.abs), 0.01)
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-3 gap-2 text-center">
        <Box label="학습용" value={`${r.nTrain}행`} />
        <Box label="평가용" value={`${r.nTest}행`} />
        <Box label="오차(MAE)" value={`${r.mae}점`} strong />
      </div>
      <p className="rounded-lg bg-emerald-50 px-3 py-2 text-base text-emerald-900">
        처음 보는 평가용 데이터에서 예측이 실제 만족도와 <b>평균적으로 {r.mae}점</b> 차이가 나요.
      </p>
      <div className="grid grid-cols-1 gap-2 text-center text-sm sm:grid-cols-3">
        <Metric label="RMSE (작을수록 ↓)" value={r.rmse} title="차이를 제곱해 평균 낸 뒤 제곱근. 크게 틀린 예측에 더 엄격해요." />
        <Metric label="R² 설명력 (1에 가까울수록 ↑)" value={r.r2} title="만족도의 오르내림 중 모델이 설명하는 비율이에요." />
        <Metric label="학습용 오차 / 평가용 오차" value={`${r.trainMae} / ${r.mae}`} title="평가용 오차가 학습용보다 훨씬 크면 과대적합을 의심해요." />
      </div>
      <p className="text-sm text-stone-600">{fitComment(r)}</p>
      {r.droppedRows > 0 && <p className="text-sm text-amber-800">빈칸이 있는 {r.droppedRows}행은 빼고 학습했어요. (미션 2에서 결측치를 「유지」했기 때문이에요)</p>}
      <div>
        <p className="mb-1 text-sm font-semibold text-stone-700">단서별 가중치: 1점 오를 때 만족도가 바뀌는 정도</p>
        <ul className="flex flex-col gap-1">
          {Object.entries(r.coefficients).map(([f, w]) => (
            <li key={f} className="grid grid-cols-[80px_minmax(0,1fr)_60px] items-center gap-2 text-base">
              <span className="text-stone-700">{f}</span>
              <span className="h-4 rounded bg-stone-100">
                <span className={`block h-full rounded ${w < 0 ? 'bg-rose-400' : 'bg-emerald-500'}`} style={{ width: `${(Math.abs(w) / maxW) * 100}%` }} />
              </span>
              <span className="text-sm text-stone-600">{w > 0 ? '+' : ''}{w}</span>
            </li>
          ))}
        </ul>
      </div>
      <TryPredict r={r} />
    </div>
  )
}

function Box({ label, value, strong }) {
  return (
    <div className={`rounded-xl p-2 ${strong ? 'bg-amber-100' : 'bg-stone-50'}`}>
      <p className="text-sm text-stone-500">{label}</p>
      <p className="text-xl font-bold text-stone-800">{value}</p>
    </div>
  )
}

function Metric({ label, value, title }) {
  return (
    <div className="rounded-lg bg-indigo-50/60 p-1.5 ring-1 ring-indigo-100" title={title}>
      <p className="text-xs text-indigo-900">{label}</p>
      <p className="text-base font-bold text-stone-800">{value}</p>
    </div>
  )
}

/** 학습용·평가용 오차를 비교해 과대적합 여부를 한 문장으로 */
function fitComment(r) {
  const gap = r.mae - r.trainMae
  const share = Math.round(Math.max(r.r2, 0) * 100)
  const fit = gap > 0.15 ? '⚠️ 평가용 오차가 학습용보다 꽤 커요. 학습 데이터만 외운 과대적합일 수 있어요.' : '✅ 학습용과 평가용 오차가 비슷해서, 처음 보는 데이터에도 비슷하게 잘 맞혀요.'
  return `📘 설명력 R² ${r.r2}: 만족도가 오르내리는 이유의 약 ${share}%를 이 단서들로 설명해요. ${fit}`
}

// 새 값 넣어 예측하기 (놀이형 활동)
function TryPredict({ r }) {
  const [input, setInput] = useState(() => Object.fromEntries(r.features.map((f) => [f, 4])))
  const values = Object.fromEntries(r.features.map((f) => [f, input[f] ?? 4]))
  return (
    <div className="rounded-xl bg-sky-50 p-3">
      <p className="mb-2 text-sm font-semibold text-sky-900">🔮 예측해 보기: 점수를 움직여 보세요</p>
      <div className="flex flex-wrap items-center gap-4">
        {r.features.map((f) => (
          <label key={f} className="flex items-center gap-2 text-sm">
            {f}
            <input type="range" min={1} max={5} step={1} value={values[f]} onChange={(e) => setInput({ ...input, [f]: Number(e.target.value) })} className="accent-sky-700" />
            <b>{values[f]}</b>
          </label>
        ))}
        <span className="ml-auto text-base">
          예상 만족도 <b className="text-xl text-sky-900">{r.predict(values)}</b>점
        </span>
      </div>
    </div>
  )
}

function ModelSummary() {
  const r = useModelResult()
  if (!r) return null
  return (
    <p className="rounded-xl bg-stone-50 p-3 text-base text-stone-700 ring-1 ring-stone-200">
      내 모델: 「{r.features.join(', ')}」(으)로 「{r.target}」 예측 · 오차(MAE) <b>{r.mae}점</b> · 가중치가 가장 큰 단서:{' '}
      <b>{Object.entries(r.coefficients).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0][0]}</b>
    </p>
  )
}
