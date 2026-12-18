// 📘 AICE 개념 노트: 미션마다 AICE Basic 시험 범위의 핵심 개념을 카드로 덧붙인다 (문구는 content/missions/m*.json의 aice.cards)
export default function AiceNote({ cards, title = '📘 AICE 개념 노트', columns = 2 }) {
  if (!cards?.length) return null
  return (
    <section className="rounded-xl bg-indigo-50/60 p-3 ring-1 ring-indigo-200" aria-label="AICE 개념 노트">
      <p className="mb-2 text-sm font-bold text-indigo-900">{title}</p>
      <ul className={`grid gap-2 ${columns === 3 ? 'grid-cols-1 sm:grid-cols-3' : columns === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
        {cards.map((c) => (
          <li key={c.name} className="rounded-lg bg-white p-2.5 ring-1 ring-indigo-100">
            <p className="text-base font-bold text-stone-800">
              <span aria-hidden="true">{c.icon}</span> {c.name}
            </p>
            <p className="text-sm leading-relaxed text-stone-600">{c.text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
