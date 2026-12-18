import { useProgress } from '../state/ProgressContext.jsx'
import Button from './Button.jsx'
import Modal from './Modal.jsx'

const MESSAGES = {
  time: {
    icon: '⏰',
    title: '곧 수업이 끝나요!',
    body: '컴퓨터실 PC는 껐다 켜면 기록이 사라질 수 있어요. 지금 탐험 일지를 저장해 드라이브나 클래스룸에 올려 두세요.',
  },
  mission: {
    icon: '🎉',
    title: '미션 완료! 탐험 일지를 저장할까요?',
    body: '다음 시간에 다른 PC에 앉아도 탐험 일지 파일만 있으면 이어서 할 수 있어요.',
  },
}

// 저장 알림 (PRD 5.4): 접속 N분 경과 / 미션 완료 때
export default function SaveReminder() {
  const { progress, reminder, saveJournal, dismissReminder } = useProgress()
  if (!reminder || !progress) return null
  const m = MESSAGES[reminder]

  return (
    <Modal
      icon={m.icon}
      title={m.title}
      onClose={dismissReminder}
      actions={
        <>
          <Button onClick={saveJournal}>💾 탐험 일지 저장</Button>
          <Button variant="secondary" onClick={dismissReminder}>
            나중에
          </Button>
        </>
      }
    >
      {m.body}
    </Modal>
  )
}
