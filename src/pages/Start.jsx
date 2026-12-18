import { useState } from 'react'
import { useNavigate } from 'react-router'
import Button from '../components/Button.jsx'
import Character from '../components/Character.jsx'
import GuideGreeting from '../components/GuideGreeting.jsx'
import HeroSlideshow from '../components/HeroSlideshow.jsx'
import Snowfall from '../components/Snowfall.jsx'
import JournalLoadButton from '../components/JournalLoadButton.jsx'
import Modal from '../components/Modal.jsx'
import MusicToggle from '../components/MusicToggle.jsx'
import { currentMission, levelOf } from '../lib/progress.js'
import { useProgress } from '../state/ProgressContext.jsx'

// 시작 화면(히어로) — 배경: 겨울 그림 슬라이드쇼(public/hero/, HeroSlideshow.jsx) + 눈 내리는 효과(Snowfall.jsx)
// 공용 PC 대응 (PRD 5.2): 이 PC에 남은 진도가 있으면 「이어하기 / 새 탐험 시작」을 고르게 한다.
export default function Start() {
  const { progress, startNew, loadJournal, saveJournal, clearAll } = useProgress()
  const navigate = useNavigate()
  const [mode, setMode] = useState(progress ? 'resume' : 'new') // 'resume' | 'new'
  const [confirmNew, setConfirmNew] = useState(false)
  const [nickname, setNickname] = useState('')

  const begin = (e) => {
    e.preventDefault()
    startNew(nickname)
    navigate('/mission/0')
  }
  const onLoaded = (p) => {
    loadJournal(p)
    navigate('/map')
  }
  const resetAndNew = (saveFirst) => {
    if (saveFirst) saveJournal()
    clearAll()
    setConfirmNew(false)
    setMode('new')
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center overflow-hidden bg-sky-100 px-4 md:px-8">
      <HeroSlideshow />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-sky-50/75 via-white/15 to-sky-900/10" aria-hidden="true" />
      <Snowfall className="absolute inset-0" />

      <MusicToggle className="absolute top-4 right-6" />

      <div className="relative mt-[8vh] flex flex-col items-center gap-6 text-center">
        <div>
          <p className="text-lg font-semibold tracking-wide text-sky-800">❄️ 데이터 분석 6단계 미션 ❄️</p>
          <h1 className="mt-2 text-4xl font-extrabold md:text-5xl text-sky-950 drop-shadow-[0_2px_8px_rgba(255,255,255,0.95)]">
            신일 데이터 탐험대
          </h1>
          <p className="mt-3 inline-block rounded-full bg-white/70 px-4 py-1 text-lg text-stone-700 backdrop-blur-sm">코딩 없이 클릭만으로, 데이터 속 숨은 이야기를 찾아 떠나요.</p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-white/90 py-2 pr-5 pl-2 text-left shadow-sm ring-1 ring-stone-200">
          <Character who="captain" size={56} />
          <p className="text-base text-stone-700">
            <span className="block text-sm font-semibold text-sky-800">탐험 대장 신일카이사르</span>
            {mode === 'resume' && progress ? `다시 왔군요, ${progress.nickname} 대원! 이어서 떠나 볼까요?` : '어서 와요, 대원! 급식 데이터 속 비밀을 함께 찾아봐요.'}
          </p>
        </div>

        {mode === 'resume' && progress ? (
          <ResumeCard progress={progress} onResume={() => navigate('/map')} onNew={() => setConfirmNew(true)} onLoaded={onLoaded} />
        ) : (
          <form onSubmit={begin} className="flex flex-col items-center gap-3">
            <label className="flex items-center gap-2 rounded-xl bg-white/90 px-4 py-2 shadow-sm ring-1 ring-stone-200">
              <span className="text-base text-stone-600">별명</span>
              <input
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                maxLength={12}
                placeholder="비워 두면 자동으로 지어 줘요"
                className="w-48 bg-transparent sm:w-64 text-base outline-none placeholder:text-stone-400"
              />
            </label>
            <p className="text-sm text-stone-500">별명은 화면에만 보여요. 실명이나 학번은 적지 마세요.</p>
            <div className="flex items-start gap-3">
              <Button type="submit" className="px-7 py-3 text-lg shadow-lg">
                탐험 시작
              </Button>
              <JournalLoadButton onLoaded={onLoaded} className="py-3 shadow-lg" />
            </div>
          </form>
        )}
      </div>

      <GuideGreeting className="relative mt-6 xl:absolute xl:right-6 xl:bottom-20 xl:mt-0" />

      <p className="relative mt-auto mb-6 max-w-xl rounded-full bg-white/85 px-5 py-2 text-center text-sm text-stone-600 shadow-sm">
        진도는 이 PC의 브라우저에만 저장돼요. 수업이 끝나기 전에 꼭 「탐험 일지 저장」을 눌러 주세요.
      </p>

      {confirmNew && (
        <Modal
          icon="⚠️"
          title="새 탐험을 시작할까요?"
          onClose={() => setConfirmNew(false)}
          actions={
            <>
              <Button onClick={() => resetAndNew(true)}>💾 일지 저장 후 새로 시작</Button>
              <Button variant="secondary" onClick={() => resetAndNew(false)}>
                저장 없이 새로 시작
              </Button>
              <Button variant="secondary" onClick={() => setConfirmNew(false)}>
                취소
              </Button>
            </>
          }
        >
          이전 탐험 기록(「{progress?.nickname}」 대원)이 이 PC에서 지워져요. 먼저 탐험 일지로 저장할까요?
        </Modal>
      )}
    </main>
  )
}

function ResumeCard({ progress, onResume, onNew, onLoaded }) {
  const saved = new Date(progress.savedAt).toLocaleString('ko-KR', {
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
  const m = currentMission(progress)

  return (
    <section className="flex w-full max-w-[440px] flex-col gap-4 rounded-2xl bg-white/95 p-5 text-left shadow-lg ring-1 ring-stone-200" aria-label="이 PC에 남은 탐험 기록">
      <div>
        <p className="text-sm text-stone-500">이 PC에 남아 있는 탐험 기록</p>
        <p className="mt-1 text-xl font-bold text-stone-800">「{progress.nickname}」 대원의 탐험</p>
        <p className="mt-1 text-base text-stone-600">
          {levelOf(progress)} · {progress.xp}XP · 미션 {m.id} 「{m.name}」 진행 중
        </p>
        <p className="text-sm text-stone-500">마지막 저장: {saved}</p>
      </div>
      <div className="flex gap-2">
        <Button onClick={onResume} className="flex-1">
          이어하기
        </Button>
        <Button variant="secondary" onClick={onNew} className="flex-1">
          새 탐험 시작
        </Button>
      </div>
      <p className="text-sm text-stone-500">내 탐험이 아니라면 「새 탐험 시작」을, 다른 PC에서 하던 탐험이면 일지를 불러오세요.</p>
      <JournalLoadButton onLoaded={onLoaded} />
    </section>
  )
}
