import { setMusicOn, useMusicOn } from '../lib/bgm.js'

// 배경음악 켜기/끄기. compact: 머리줄용 작은 아이콘 버튼
export default function MusicToggle({ compact = false, className = '' }) {
  const on = useMusicOn()
  const label = on ? '배경음악 끄기' : '배경음악 켜기'
  return (
    <button
      type="button"
      data-music-toggle
      aria-pressed={on}
      aria-label={compact ? label : undefined}
      title={label}
      onClick={() => setMusicOn(!on)}
      className={
        compact
          ? `rounded-lg px-2 py-1 text-lg hover:bg-stone-100 ${on ? '' : 'opacity-50'} ${className}`
          : `rounded-full bg-white/90 px-4 py-2 text-sm font-semibold shadow-sm ring-1 ring-stone-200 hover:bg-white ${on ? 'text-emerald-800' : 'text-stone-500'} ${className}`
      }
    >
      {compact ? (on ? '🎵' : '🔇') : on ? '🎵 배경음악 켜짐' : '🔇 배경음악 꺼짐'}
    </button>
  )
}
