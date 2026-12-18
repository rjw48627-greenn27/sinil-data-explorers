// 앱에 포함된 샘플 데이터를 불러온다 (서버·DB 없이 앱 파일 안의 CSV를 읽음)
import Papa from 'papaparse'
import lunchCsv from '../content/datasets/lunch-2026.csv?raw'
import lunchMeta from '../content/datasets/lunch-2026.json'

const DATASETS = {
  'lunch-2026': { csv: lunchCsv, meta: lunchMeta },
}

/**
 * CSV 글자를 행 배열로 바꾼다.
 * 수치 열은 숫자로, 빈칸은 null로 만든다. 범주 열(학년 포함)은 글자로 둔다.
 */
export function parseCsv(csv, meta) {
  const types = Object.fromEntries(meta.columns.map((c) => [c.name, c.type]))
  const { data } = Papa.parse(csv.trim(), { header: true, skipEmptyLines: true })
  return data.map((raw) => {
    const row = {}
    for (const col of meta.columns) {
      const v = (raw[col.name] ?? '').trim()
      if (v === '') row[col.name] = null
      else if (types[col.name] === 'number') row[col.name] = Number(v)
      else row[col.name] = v
    }
    return row
  })
}

/** 데이터 id로 원본 행과 설명(meta)을 돌려준다. 원본은 절대 고치지 않는다. */
export function loadDataset(id) {
  const ds = DATASETS[id]
  if (!ds) throw new Error(`알 수 없는 데이터: ${id}`)
  return { meta: ds.meta, rows: parseCsv(ds.csv, ds.meta) }
}

export function numericColumns(meta) {
  return meta.columns.filter((c) => c.type === 'number').map((c) => c.name)
}

export function categoryColumns(meta) {
  return meta.columns.filter((c) => c.type === 'category').map((c) => c.name)
}
