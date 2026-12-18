// 완료 인증서: 별명·배지·레벨·완료 일시·힌트 사용 수·확인 코드 → PNG 저장 (PRD 5.6)
// 힌트 사용 수는 보고서가 아닌 인증서에만 보인다 (PRD 3.2).
import { useRef, useState } from 'react'
import Button from '../components/Button.jsx'
import Character from '../components/Character.jsx'
import TopBar from '../components/TopBar.jsx'
import missions from '../content/missions/list.json'
import { saveElementAsPng } from '../lib/capture.js'
import { certificateFacts, verificationCode } from '../lib/certificate.js'
import { levelOf } from '../lib/progress.js'
import { useProgress } from '../state/ProgressContext.jsx'

const fmt = (iso) =>
  new Date(iso).toLocaleString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Seoul' })

export default function Certificate() {
  const { progress } = useProgress()
  const ref = useRef(null)
  const [state, setState] = useState('idle') // idle | saving | saved | error
  const facts = certificateFacts(progress)
  const code = verificationCode(facts)

  const save = async () => {
    setState('saving')
    try {
      await saveElementAsPng(ref.current, `완료인증서_${progress.nickname.replace(/[\\/:*?"<>|\s]/g, '_')}.png`)
      setState('saved')
    } catch (e) {
      console.error(e)
      setState('error')
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-stone-200">
      <TopBar />
      <div className="flex flex-wrap items-center gap-2 border-b border-stone-300 bg-white px-3 py-2 md:px-5">
        <Button to="/map" variant="secondary" className="px-3 py-1.5 text-sm">
          ← 탐험 지도
        </Button>
        <Button to="/report" variant="secondary" className="px-3 py-1.5 text-sm">
          📄 보고서
        </Button>
        <p className="flex-1 text-sm" role="status">
          {state === 'saved' && <span className="font-semibold text-emerald-700">✓ 인증서를 저장했어요! 보고서 PDF와 함께 제출해 주세요.</span>}
          {state === 'error' && <span className="font-semibold text-rose-700">저장하지 못했어요. 다시 눌러 보고, 계속 안 되면 선생님께 알려 주세요.</span>}
        </p>
        <Button onClick={save} disabled={state === 'saving'} className="px-4 py-1.5">
          {state === 'saving' ? '저장 중…' : '🖼️ 인증서 이미지 저장'}
        </Button>
      </div>

      <main className="flex flex-1 items-center overflow-x-auto p-3 md:justify-center">
        <div ref={ref} className="w-[900px] shrink-0 bg-white p-3">
          <div className="flex flex-col items-center gap-4 rounded-xl border-4 border-double border-amber-500 bg-gradient-to-b from-amber-50 to-white px-12 py-7 text-center text-stone-800">
            <p className="text-sm tracking-[0.3em] text-amber-700">신일 데이터 탐험대</p>
            <h1 className="text-4xl font-bold">탐험 완료 인증서</h1>
            <p className="text-lg">
              <b className="text-2xl text-emerald-800">{progress.nickname}</b> 대원은 데이터 분석 6단계 탐험을 모두 마치고
              <br />
              <b>「{levelOf(progress)}」</b>가 되었음을 인증합니다.
            </p>

            <ul className="grid w-full grid-cols-7 gap-2" aria-label="받은 배지">
              {missions.map((m) => {
                const got = progress.badges.includes(m.badgeName)
                return (
                  <li key={m.id} className={`flex flex-col items-center gap-1 rounded-xl py-2 ${got ? 'bg-white ring-1 ring-amber-300' : 'bg-stone-100 opacity-40'}`}>
                    <span className="text-3xl" aria-hidden="true">
                      {m.badge}
                    </span>
                    <span className="text-xs font-semibold">{m.badgeName}</span>
                  </li>
                )
              })}
            </ul>

            <dl className="grid w-full grid-cols-4 gap-3 text-sm">
              <Fact label="레벨" value={levelOf(progress)} />
              <Fact label="경험치" value={`${facts.xp} XP`} />
              <Fact label="힌트 사용" value={`${facts.hintsUsed}회`} />
              <Fact label="완료 일시" value={fmt(facts.finishedAt)} />
            </dl>

            <div className="flex w-full items-end justify-between border-t border-amber-200 pt-4">
              <div className="text-left">
                <p className="text-xs text-stone-400">확인 코드 (참고용)</p>
                <p className="font-mono text-2xl font-bold tracking-widest text-stone-700">{code}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-stone-500">대전신일여자고등학교</p>
                <p className="flex items-center justify-end gap-2 text-base font-semibold">
                  <Character who="captain" size={40} decorative /> 탐험 대장 신일카이사르
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

function Fact({ label, value }) {
  return (
    <div className="rounded-xl bg-white px-3 py-2 ring-1 ring-stone-200">
      <dt className="text-xs text-stone-400">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  )
}
