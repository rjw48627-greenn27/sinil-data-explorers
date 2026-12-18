// 앱 전체가 함께 쓰는 진도 상태
// - 바뀔 때마다 localStorage에 자동 저장 (PRD 5.1)
// - 미션 완료 때와 접속 N분 뒤에 저장 알림을 띄울 수 있도록 reminder 상태를 둔다 (PRD 5.4)
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import settings from '../content/settings.json'
import { completeMission, createProgress, journalFileName, levelOf } from '../lib/progress.js'
import { clearSaved, downloadJson, loadSaved, saveProgress, storageAvailable } from '../lib/storage.js'

const ProgressContext = createContext(null)

export function ProgressProvider({ children }) {
  const [progress, setProgress] = useState(loadSaved)
  const [storageOk] = useState(storageAvailable)
  // 저장 알림: null | 'time'(접속 N분 경과) | 'mission'(미션 완료)
  const [reminder, setReminder] = useState(null)
  const [lastJournalAt, setLastJournalAt] = useState(null)
  // 레벨 업 축하 (PRD 3.2): 미션을 완료할 때, 마지막으로 축하한 레벨보다 올랐으면 저장 알림 창에서 함께 축하한다
  const [celebrated, setCelebrated] = useState(() => (progress ? levelOf(progress) : null))
  const [levelUp, setLevelUp] = useState(null)

  useEffect(() => {
    if (progress) saveProgress(progress)
  }, [progress])

  // 서버가 없어 수업 종료 시각을 모르므로, 앱을 연 뒤 N분이 지나면 알린다
  useEffect(() => {
    const ms = settings.saveReminderMinutes * 60 * 1000
    const id = setTimeout(() => setReminder((r) => r ?? 'time'), ms)
    return () => clearTimeout(id)
  }, [])

  /** 순수 함수(progress.js)로 진도를 바꾸고 저장 시각을 갱신한다 */
  const update = useCallback((fn, ...args) => {
    setProgress((p) => (p ? { ...fn(p, ...args), savedAt: new Date().toISOString() } : p))
  }, [])

  const value = useMemo(
    () => ({
      progress,
      storageOk,
      reminder,
      lastJournalAt,
      update,
      levelUp,
      startNew: (nickname) => {
        const p = createProgress(nickname)
        setProgress(p)
        setCelebrated(levelOf(p))
      },
      loadJournal: (p) => {
        setProgress({ ...p, savedAt: new Date().toISOString() })
        setCelebrated(levelOf(p))
      },
      clearAll: () => {
        clearSaved()
        setProgress(null)
      },
      finishMission: (id) => {
        if (progress) {
          const next = levelOf(completeMission(progress, id))
          if (next !== celebrated) {
            setLevelUp(next)
            setCelebrated(next)
          }
        }
        update(completeMission, id)
        setReminder('mission')
      },
      saveJournal: () => {
        if (!progress) return
        downloadJson(progress, journalFileName(progress))
        setLastJournalAt(new Date())
        setReminder(null)
        setLevelUp(null)
      },
      dismissReminder: () => {
        setReminder(null)
        setLevelUp(null)
      },
    }),
    [progress, storageOk, reminder, lastJournalAt, update, levelUp, celebrated],
  )

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('ProgressProvider 안에서만 쓸 수 있어요')
  return ctx
}
