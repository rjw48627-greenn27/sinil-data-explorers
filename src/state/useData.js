// 미션 화면에서 쓰는 데이터
// 정리된 데이터 = 원본 + 학생의 처리 선택 (열 때마다 다시 계산, PRD 3.4-1)
import { useMemo } from 'react'
import { loadDataset } from '../lib/dataset.js'
import { applyPreprocess } from '../lib/preprocess.js'
import { useProgress } from './ProgressContext.jsx'

const dataset = loadDataset('lunch-2026') // 앱에 포함된 데이터, 한 번만 읽는다

export function useDataset() {
  return dataset
}

export function useCleanData() {
  const { progress } = useProgress()
  const choices = progress.preprocess
  return useMemo(() => applyPreprocess(dataset.rows, dataset.meta, choices), [choices])
}
