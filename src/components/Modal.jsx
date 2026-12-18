import { useEffect, useId, useRef } from 'react'

// 확인 창. Esc로 닫히고, 열리면 첫 버튼에 초점이 간다 (키보드 조작, PRD 8 접근성)
export default function Modal({ title, icon, children, actions, onClose }) {
  const titleId = useId()
  const boxRef = useRef(null)

  useEffect(() => {
    boxRef.current?.querySelector('button')?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-6">
      <div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        {icon && (
          <p className="mb-2 text-4xl" aria-hidden="true">
            {icon}
          </p>
        )}
        <h2 id={titleId} className="text-xl font-bold text-stone-800">
          {title}
        </h2>
        <div className="mt-2 text-base leading-relaxed text-stone-600">{children}</div>
        <div className="mt-6 flex flex-wrap justify-end gap-2">{actions}</div>
      </div>
    </div>
  )
}
