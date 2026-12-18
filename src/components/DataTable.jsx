// 데이터 표: 문제 셀 하이라이트, 행 번호는 원본 기준(1부터)
// highlight(rowIndex, column) → 'missing' | 'outlier' | 'duplicate' | undefined
const MARK = {
  missing: 'bg-amber-200 text-amber-900',
  outlier: 'bg-rose-200 text-rose-900 font-bold',
  duplicate: 'bg-sky-100 text-sky-900',
}
const LABEL = { missing: '빈칸', outlier: '이상치', duplicate: '중복' }

export default function DataTable({ rows, columns, highlight, maxRows = 50, caption }) {
  const shown = rows.slice(0, maxRows)
  return (
    <div className="relative overflow-auto rounded-lg ring-1 ring-stone-200">
      <table className="w-full border-collapse text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="sticky top-0 bg-stone-100 text-stone-600">
          <tr>
            <th scope="col" className="px-2 py-1.5 text-right font-medium">
              행
            </th>
            {columns.map((c) => (
              <th key={c} scope="col" className="px-2 py-1.5 text-left font-medium whitespace-nowrap">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shown.map((row, i) => {
            const rowNo = (row._row ?? i) + 1
            return (
              <tr key={`${rowNo}-${i}`} className="border-t border-stone-100">
                <td className="px-2 py-1 text-right text-stone-400">{rowNo}</td>
                {columns.map((c) => {
                  const mark = highlight?.(row._row ?? i, c)
                  const v = row[c]
                  return (
                    <td key={c} className={`px-2 py-1 whitespace-nowrap ${mark ? MARK[mark] : 'text-stone-700'}`} title={mark ? LABEL[mark] : undefined}>
                      {v === null ? <span aria-label="빈칸">␣</span> : v}
                      {mark && <span className="sr-only"> ({LABEL[mark]})</span>}
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
      {rows.length > maxRows && <p className="bg-stone-50 px-3 py-1.5 text-sm text-stone-500">… 전체 {rows.length}행 중 {maxRows}행만 보여 줘요</p>}
    </div>
  )
}
