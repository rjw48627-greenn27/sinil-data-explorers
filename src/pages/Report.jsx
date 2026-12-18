// 탐험 보고서: A4 쪽 단위 미리보기 → 쪽마다 캡처해 PDF로 저장 (PRD 5.5)
// 학번·이름은 이 화면의 메모리에만 있고 localStorage·탐험 일지에 저장하지 않는다.
import { useMemo, useRef, useState } from 'react'
import Button from '../components/Button.jsx'
import ChartView from '../components/ChartView.jsx'
import TopBar from '../components/TopBar.jsx'
import { savePagesAsPdf } from '../lib/capture.js'
import { chartTitle } from '../lib/charts.js'
import { LAST_MISSION, isDone, markReportSaved } from '../lib/progress.js'
import { buildReport, chunk, reportFileName } from '../lib/report.js'
import { useProgress } from '../state/ProgressContext.jsx'
import { useDataset } from '../state/useData.js'

const today = () => new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Seoul' })

export default function Report() {
  const { progress, update } = useProgress()
  const { rows, meta } = useDataset()
  const report = useMemo(() => buildReport(progress, rows, meta), [progress, rows, meta])
  const [student, setStudent] = useState({ id: '', name: '' })
  const [state, setState] = useState({ kind: 'idle' }) // idle | missing | saving | saved | error
  const [capturing, setCapturing] = useState(false)
  const pagesRef = useRef(null)
  const idRef = useRef(null)

  const chartPages = chunk(report.charts, 2)
  const total = 2 + chartPages.length + 1

  const save = async () => {
    if (!student.id.trim() || !student.name.trim()) {
      setState({ kind: 'missing' })
      idRef.current?.scrollIntoView({ block: 'center' })
      idRef.current?.focus()
      return
    }
    setState({ kind: 'saving', page: 0, total })
    setCapturing(true) // 입력란을 글자로 바꿔서 찍는다
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    try {
      const pages = [...pagesRef.current.querySelectorAll('[data-page]')]
      await savePagesAsPdf(pages, reportFileName({ studentId: student.id, studentName: student.name, nickname: progress.nickname }), (page) =>
        setState({ kind: 'saving', page, total }),
      )
      update(markReportSaved)
      setState({ kind: 'saved' })
    } catch (e) {
      console.error(e)
      setState({ kind: 'error' })
    } finally {
      setCapturing(false)
    }
  }

  const done = isDone(progress, LAST_MISSION)

  return (
    <div className="flex min-h-dvh flex-col bg-stone-200">
      <TopBar />
      <div className="sticky top-0 z-30 flex flex-wrap items-center gap-2 border-b border-stone-300 bg-white/95 px-5 py-2 backdrop-blur">
        <Button to="/mission/6" variant="secondary" className="px-3 py-1.5 text-sm">
          ← 미션 6으로
        </Button>
        <p className="flex-1 text-sm text-stone-600" role="status">
          {state.kind === 'missing' && <span className="font-semibold text-rose-700">첫 장에 학번과 이름을 먼저 적어 주세요.</span>}
          {state.kind === 'saving' && `PDF 만드는 중… (${state.page}/${state.total}쪽)`}
          {state.kind === 'saved' && <span className="font-semibold text-emerald-700">✓ PDF를 저장했어요! 다운로드 폴더에서 확인하고 클래스룸 등에 올려 주세요.</span>}
          {state.kind === 'error' && <span className="font-semibold text-rose-700">PDF를 만들지 못했어요. 다시 눌러 보고, 계속 안 되면 선생님께 알려 주세요.</span>}
          {state.kind === 'idle' &&
            (progress.staleNotes.length ? (
              <span className="font-semibold text-amber-800">
                ⚠️ 미션 {progress.staleNotes.join('·')}의 해석이 바뀐 데이터와 맞지 않을 수 있어요. 다시 확인하고 저장하면 더 좋은 보고서가 돼요.
              </span>
            ) : (
              `A4 ${total}쪽 · 첫 장에 학번·이름을 적고 PDF로 저장해요. 학번·이름은 저장되지 않아요.`
            ))}
        </p>
        {state.kind === 'saved' && !done && (
          <Button to="/mission/6" variant="secondary" className="px-3 py-1.5 text-sm">
            미션 6 완료하러 가기 →
          </Button>
        )}
        {done && (
          <Button to="/certificate" variant="secondary" className="px-3 py-1.5 text-sm">
            🏆 완료 인증서
          </Button>
        )}
        <Button onClick={save} disabled={state.kind === 'saving'} className="px-4 py-1.5">
          {state.kind === 'saving' ? '저장 중…' : '📄 PDF 저장'}
        </Button>
      </div>

      <main ref={pagesRef} className="flex flex-col items-start gap-6 overflow-x-auto px-3 py-6 md:items-center md:px-0">
        <Page n={1} total={total} nickname={report.nickname}>
          <Cover report={report} student={student} setStudent={setStudent} capturing={capturing} idRef={idRef} missing={state.kind === 'missing'} />
        </Page>
        <Page n={2} total={total} nickname={report.nickname}>
          <PreprocessSection report={report} />
          <FindingSection report={report} />
        </Page>
        {chartPages.map((charts, i) => (
          <Page key={i} n={3 + i} total={total} nickname={report.nickname}>
            {i === 0 && <H2 n={5}>시각화</H2>}
            {charts.map((c) => (
              <ChartBlock key={`${c.type}-${c.x}-${c.y}`} chart={c} rows={report.rows} />
            ))}
          </Page>
        ))}
        <Page n={total} total={total} nickname={report.nickname}>
          <ModelSection report={report} />
          <ConclusionSection report={report} />
        </Page>
      </main>
    </div>
  )
}

// A4 = 210×297mm → 화면 96dpi에서 794×1123px. 쪽마다 따로 캡처한다.
function Page({ n, total, nickname, children }) {
  return (
    <section data-page className="relative flex h-[1123px] w-[794px] shrink-0 flex-col gap-6 overflow-hidden bg-white px-14 pt-14 pb-16 text-[15px] leading-relaxed text-stone-800 shadow-md">
      {children}
      <footer className="absolute inset-x-14 bottom-6 flex justify-between border-t border-stone-200 pt-2 text-xs text-stone-400">
        <span>신일 데이터 탐험대 · 급식 만족도 데이터 분석 보고서</span>
        <span>
          {nickname} · {n} / {total}
        </span>
      </footer>
    </section>
  )
}

function H2({ n, children }) {
  return (
    <h2 className="flex items-center gap-2 border-b-2 border-emerald-700 pb-1 text-xl font-bold text-emerald-900">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-700 text-sm text-white">{n}</span>
      {children}
    </h2>
  )
}

function Empty({ children = '기록이 없어요.' }) {
  return <p className="text-stone-400">({children})</p>
}

function Cover({ report, student, setStudent, capturing, idRef, missing }) {
  const field = (key, label, ref) => (
    <label className="flex items-end gap-3">
      <span className="w-14 text-base font-semibold text-stone-600">{label}</span>
      {capturing ? (
        <span className="flex-1 border-b-2 border-stone-400 px-1 pb-1 text-lg">{student[key]}</span>
      ) : (
        <input
          ref={ref}
          value={student[key]}
          onChange={(e) => setStudent({ ...student, [key]: e.target.value })}
          maxLength={key === 'id' ? 10 : 20}
          autoComplete="off"
          placeholder={key === 'id' ? '예: 20315' : '이름'}
          className={`flex-1 border-b-2 bg-amber-50 px-1 pb-1 text-lg outline-none focus:border-emerald-600 ${missing && !student[key].trim() ? 'border-rose-500' : 'border-stone-400'}`}
        />
      )}
    </label>
  )
  return (
    <>
      <div className="rounded-2xl bg-emerald-800 px-8 py-8 text-white">
        <p className="text-sm tracking-widest text-emerald-200">신일 데이터 탐험대 · 탐험 보고서</p>
        <h1 className="mt-2 text-3xl font-bold">급식 만족도 데이터 분석 보고서</h1>
        <p className="mt-3 text-emerald-100">문제 정의 → 전처리 → 탐색 → 시각화 → 예측 → 결론</p>
      </div>
      <div className="grid grid-cols-[1fr_200px] gap-8">
        <div className="flex flex-col gap-4">
          {field('id', '학번', idRef)}
          {field('name', '이름')}
        </div>
        <dl className="text-sm text-stone-600">
          <dt className="text-stone-400">작성일</dt>
          <dd className="mb-2">{today()}</dd>
          <dt className="text-stone-400">탐험 대원</dt>
          <dd>{report.nickname}</dd>
        </dl>
      </div>

      <H2 n={1}>탐구 질문</H2>
      {report.question ? <p className="rounded-xl bg-emerald-50 px-5 py-4 text-lg font-semibold text-emerald-900">「{report.question}」</p> : <Empty />}

      <H2 n={2}>데이터 소개</H2>
      <dl className="grid grid-cols-[90px_1fr] gap-x-4 gap-y-1.5">
        <dt className="font-semibold text-stone-500">데이터</dt>
        <dd>
          {report.dataset.title} ({report.dataset.rawCount}행 × {report.dataset.columns.length}열)
        </dd>
        <dt className="font-semibold text-stone-500">출처</dt>
        <dd>{report.dataset.source}</dd>
        <dt className="font-semibold text-stone-500">수집 방법</dt>
        <dd>{report.dataset.method}</dd>
        <dt className="font-semibold text-stone-500">주의할 점</dt>
        <dd>{report.dataset.caution}</dd>
      </dl>
      <table className="w-full text-sm">
        <caption className="mb-1 text-left text-stone-500">열(변수) 설명</caption>
        <tbody>
          {report.dataset.columns.map((c) => (
            <tr key={c.name} className="border-t border-stone-100">
              <td className="w-28 py-1 font-semibold">{c.name}</td>
              <td className="w-24 text-stone-500">{{ number: '수치', category: '범주', datetime: '날짜·시간' }[c.type]}</td>
              <td className="text-stone-600">{c.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

function PreprocessSection({ report }) {
  return (
    <>
      <H2 n={3}>전처리 내용과 이유</H2>
      <p>
        원본 <b>{report.dataset.rawCount}행</b>에서 문제 {report.preprocess.length}가지를 찾아 처리해 <b>{report.cleanCount}행</b>으로 정리했다.
      </p>
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-stone-100 text-left">
            <th className="px-2 py-1.5">문제</th>
            <th className="px-2">처리</th>
            <th className="px-2">이유</th>
            <th className="px-2">결과</th>
          </tr>
        </thead>
        <tbody>
          {report.preprocess.map((r) => (
            <tr key={r.problem} className="border-b border-stone-100 align-top">
              <td className="w-44 px-2 py-1.5">{r.problem}</td>
              <td className="w-20 px-2 py-1.5 font-semibold">{r.action}</td>
              <td className="px-2 py-1.5">{r.reason || '-'}</td>
              <td className="w-32 px-2 py-1.5 text-stone-500">{r.result}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

function FindingSection({ report }) {
  return (
    <>
      <H2 n={4}>발견한 사실</H2>
      <div>
        <p className="mb-2 text-sm text-stone-500">만족도와의 상관계수 (정리된 데이터 기준)</p>
        <ul className="flex flex-col gap-1.5">
          {report.correlations.map((c) => (
            <li key={c.column} className="grid grid-cols-[90px_1fr_190px] items-center gap-3 text-sm">
              <span className="font-semibold">{c.column}</span>
              <span className="h-3.5 rounded bg-stone-100">
                <span className={`block h-full rounded ${c.r < 0 ? 'bg-rose-400' : 'bg-emerald-600'}`} style={{ width: `${Math.abs(c.r) * 100}%` }} />
              </span>
              <span className="text-stone-600">
                {c.r} · {c.text}
              </span>
            </li>
          ))}
        </ul>
      </div>
      {report.finding ? <Quote>{report.finding}</Quote> : <Empty>발견한 사실을 적지 않았어요</Empty>}
    </>
  )
}

function Quote({ children }) {
  return <p className="rounded-r-xl border-l-4 border-amber-400 bg-amber-50 px-4 py-3">✍️ {children}</p>
}

function ChartBlock({ chart, rows }) {
  return (
    <div className="flex flex-col gap-2">
      <ChartView rows={rows} spec={chart} height={300} />
      {chart.note ? <Quote>{chart.note}</Quote> : <Empty>{chartTitle(chart)}의 해석을 적지 않았어요</Empty>}
    </div>
  )
}

function ModelSection({ report }) {
  const m = report.model
  return (
    <>
      <H2 n={6}>예측 결과</H2>
      {m ? (
        <>
          <p>
            「{m.features.join(', ')}」(으)로 「{m.target}」를 예측하는 선형회귀 모델을 만들었다. 데이터의 약 80%({m.nTrain}행)로 학습하고, 남겨 둔 {m.nTest}행으로 평가했다.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-amber-50 p-4 text-center">
              <p className="text-sm text-stone-500">오차(MAE)</p>
              <p className="text-3xl font-bold">{m.mae}점</p>
              <p className="text-sm text-stone-600">예측이 실제와 평균 {m.mae}점 차이</p>
            </div>
            <table className="text-sm">
              <caption className="mb-1 text-left text-stone-500">단서별 가중치 (1점 오를 때 만족도 변화)</caption>
              <tbody>
                {Object.entries(m.coefficients).map(([f, w]) => (
                  <tr key={f} className="border-t border-stone-100">
                    <td className="py-1 font-semibold">{f}</td>
                    <td className="text-right">
                      {w > 0 ? '+' : ''}
                      {w}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {m.droppedRows > 0 && <p className="text-sm text-stone-500">빈칸이 있는 {m.droppedRows}행은 학습·평가에서 뺐다.</p>}
          {report.modelNote ? <Quote>{report.modelNote}</Quote> : <Empty>예측 결과 해석을 적지 않았어요</Empty>}
        </>
      ) : (
        <Empty>예측 모델을 만들지 않았어요</Empty>
      )}
    </>
  )
}

function ConclusionSection({ report }) {
  return (
    <>
      <H2 n={7}>결론과 한계</H2>
      <div className="flex flex-col gap-3">
        <div>
          <p className="mb-1 font-semibold text-emerald-800">결론</p>
          {report.conclusion ? <p className="whitespace-pre-wrap rounded-xl bg-emerald-50 px-4 py-3">{report.conclusion}</p> : <Empty>결론을 적지 않았어요</Empty>}
        </div>
        <div>
          <p className="mb-1 font-semibold text-stone-600">한계와 더 알아보고 싶은 점</p>
          {report.limitation ? <p className="whitespace-pre-wrap rounded-xl bg-stone-50 px-4 py-3">{report.limitation}</p> : <Empty>한계를 적지 않았어요</Empty>}
        </div>
      </div>
    </>
  )
}
