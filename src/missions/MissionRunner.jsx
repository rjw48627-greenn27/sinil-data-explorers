// 모든 미션이 함께 쓰는 틀: 안내 → 실습 → 확인 질문 → 해석 기록 → 완료 (PRD 3)
// 각 미션은 steps 배열만 넘기면 된다. 마지막 '완료' 단계는 이 틀이 그린다.
import { createContext, useCallback, useContext, useState } from 'react'
import { useNavigate } from 'react-router'
import Character from '../components/Character.jsx'
import MissionLayout, { Button, HelperBubble, useScrollCurrentIntoView } from '../components/MissionLayout.jsx'
import missions from '../content/missions/list.json'
import { LAST_MISSION, isDone } from '../lib/progress.js'
import { useProgress } from '../state/ProgressContext.jsx'

const MissionContext = createContext({ say: () => {} })

/** 미션 도우미 말풍선에 말하게 한다: const say = useSay(); say('힌트...') */
// eslint-disable-next-line react-refresh/only-export-components
export function useSay() {
  return useContext(MissionContext).say
}

/**
 * @param {{
 *   id: number,
 *   steps: { title: string, helper: string, content: React.ReactNode, canNext?: boolean, blockedText?: string }[],
 *   done: { concept: string, captain: string },
 * }} props
 */
export default function MissionRunner({ id, steps, done: doneInfo, initialStep = 0 }) {
  const mission = missions.find((m) => m.id === id)
  const { progress, finishMission } = useProgress()
  const navigate = useNavigate()
  const completed = isDone(progress, id)

  const allSteps = [...steps, { title: '완료', helper: '', content: null, canNext: true }]
  const [index, setIndex] = useState(initialStep)
  const [reached, setReached] = useState(completed ? allSteps.length - 1 : initialStep)
  const [message, setMessage] = useState(null) // 도우미가 지금 하는 말 (없으면 단계 기본 말)

  const say = useCallback((text) => setMessage(text), [])
  const step = allSteps[index]
  const isLast = index === allSteps.length - 1
  const canNext = step.canNext !== false
  const stepListRef = useScrollCurrentIntoView(index)

  const go = (i) => {
    setIndex(i)
    setReached((r) => Math.max(r, i))
    setMessage(null)
  }

  const last = id === LAST_MISSION
  const nextMission = last ? '/certificate' : `/mission/${id + 1}`
  const complete = () => {
    finishMission(id)
    navigate(last ? '/certificate' : '/map') // 마지막 미션은 바로 완료 인증서로
  }

  return (
    <MissionContext.Provider value={{ say }}>
      <MissionLayout
        missionId={id}
        guide={
          <>
            <p className="text-sm text-stone-500">미션 {id}</p>
            <h1 className="mb-2 text-xl font-bold text-stone-800 md:mb-4">
              {mission.badge} {mission.name}
            </h1>
            <ol ref={stepListRef} className="relative flex gap-1 overflow-x-auto md:flex-col">
              {allSteps.map((s, i) => {
                const open = i <= reached
                return (
                  <li key={s.title} className="shrink-0 whitespace-nowrap md:shrink md:whitespace-normal">
                    <button
                      type="button"
                      disabled={!open}
                      onClick={() => go(i)}
                      aria-current={i === index ? 'step' : undefined}
                      className={
                        'w-full rounded-lg px-3 py-1.5 text-left text-base ' +
                        (i === index
                          ? 'bg-emerald-50 font-bold text-emerald-800'
                          : open
                            ? 'text-stone-700 hover:bg-stone-100'
                            : 'cursor-not-allowed text-stone-400')
                      }
                    >
                      {i < reached || completed ? '✓' : i + 1}. {s.title}
                    </button>
                  </li>
                )
              })}
            </ol>
            {completed && (
              <p className="mt-4 hidden rounded-lg bg-emerald-50 md:block px-3 py-2 text-sm text-emerald-800">✓ 완료한 미션이에요. 단계를 눌러 다시 볼 수 있어요.</p>
            )}
          </>
        }
        helper={<HelperBubble>{message ?? (isLast ? '미션을 모두 해냈어요! 아래 버튼을 눌러 배지를 받아요.' : step.helper)}</HelperBubble>}
        prev={
          index === 0 ? (
            <Button to="/map" variant="secondary">
              ← 탐험 지도
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => go(index - 1)}>
              ← 이전
            </Button>
          )
        }
        next={
          isLast ? (
            completed ? (
              <Button to={nextMission}>{last ? '🏆 완료 인증서 →' : '다음 미션 →'}</Button>
            ) : (
              <Button onClick={complete}>🏅 미션 완료하기</Button>
            )
          ) : (
            <div className="flex items-center gap-3">
              {!canNext && step.blockedText && <span className="text-right text-sm leading-tight text-stone-500">{step.blockedText}</span>}
              <Button disabled={!canNext} onClick={() => go(index + 1)}>
                다음 →
              </Button>
            </div>
          )
        }
      >
        {isLast ? <DoneCard mission={mission} info={doneInfo} completed={completed} /> : step.content}
      </MissionLayout>
    </MissionContext.Provider>
  )
}

// 미션 완료 화면: 배지, 탐험 대장 한마디, 핵심 개념 요약 (PRD 6)
function DoneCard({ mission, info, completed }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 text-center">
      <div className="animate-[bounce_1s_ease-in-out_2] text-7xl" aria-hidden="true">
        {mission.badge}
      </div>
      <p className="text-2xl font-bold text-stone-800">
        「{mission.badgeName}」 배지{completed ? '를 받았어요' : '가 기다리고 있어요'}!
      </p>
      <div className="flex max-w-xl items-start gap-3 rounded-2xl bg-emerald-50 p-4 text-left">
        <Character who="captain" size={64} decorative />
        <div>
          <p className="text-sm font-semibold text-emerald-800">탐험 대장 신일카이사르</p>
          <p className="text-base text-stone-700">{info.captain}</p>
        </div>
      </div>
      <div className="max-w-xl rounded-2xl bg-amber-50 p-4 text-left ring-1 ring-amber-200">
        <p className="text-sm font-semibold text-amber-800">📌 핵심 개념</p>
        <p className="text-base text-stone-700">{info.concept}</p>
      </div>
    </div>
  )
}
