import { describe, expect, it } from 'vitest'
import { meanAbsoluteError, rootMeanSquaredError, rSquared } from './ml.js'

describe('회귀 평가 지표', () => {
  const actual = [3, 4, 5]
  it('완벽한 예측: MAE·RMSE 0, R² 1', () => {
    expect(meanAbsoluteError(actual, actual)).toBe(0)
    expect(rootMeanSquaredError(actual, actual)).toBe(0)
    expect(rSquared(actual, actual)).toBe(1)
  })
  it('RMSE는 크게 틀린 예측을 더 무겁게 본다', () => {
    const small = [2, 5, 4] // 모두 1점씩 틀림
    const big = [3, 4, 2] // 한 번만 3점 틀림
    expect(meanAbsoluteError(actual, small)).toBe(meanAbsoluteError(actual, big))
    expect(rootMeanSquaredError(actual, big)).toBeGreaterThan(rootMeanSquaredError(actual, small))
  })
  it('평균으로만 찍으면 R² 0', () => {
    expect(rSquared(actual, [4, 4, 4])).toBeCloseTo(0)
  })
})
