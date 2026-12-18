// 미션 5 머신러닝: 학습/평가 분할(고정 시드) → 다중 선형회귀 → 평가 지표(MAE·RMSE·R²)
import MLR from 'ml-regression-multivariate-linear'
import { createRandom, shuffle } from './random.js'

export const DEFAULT_SEED = 42
const round = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d

/**
 * 학습용/평가용으로 나눈다. 같은 행·같은 seed면 언제나 같은 결과 (PRD 3.4-4).
 * 행마다 원본 행 번호(_row)와 seed만으로 평가용 여부를 정한다. 그래서 미션 2에서 다른 행을
 * 지우거나 채워도 남은 행의 소속이 바뀌지 않고, 처리 방법 사이의 비교가 공정해진다.
 * (평가용 비율은 정확히 20%가 아니라 "약 20%"가 된다)
 */
export function trainTestSplit(rows, { testRatio = 0.2, seed = DEFAULT_SEED } = {}) {
  const isTest = (row, i) => createRandom(seed * 100003 + (row._row ?? i))() < testRatio
  const train = []
  const test = []
  rows.forEach((row, i) => (isTest(row, i) ? test : train).push(row))
  // 화면에 보여 줄 순서도 고정되도록 seed로 섞는다
  const random = createRandom(seed)
  return { train: shuffle(train, random), test: shuffle(test, random) }
}

/** 평균 절대 오차: 예측이 실제와 평균적으로 몇 점 차이 나는지 */
export function meanAbsoluteError(actual, predicted) {
  const sum = actual.reduce((s, y, i) => s + Math.abs(y - predicted[i]), 0)
  return sum / actual.length
}

/** 평균 제곱근 오차: 차이를 제곱해 평균 낸 뒤 제곱근 — 크게 틀린 예측을 더 무겁게 본다 */
export function rootMeanSquaredError(actual, predicted) {
  const sum = actual.reduce((s, y, i) => s + (y - predicted[i]) ** 2, 0)
  return Math.sqrt(sum / actual.length)
}

/** 결정계수(R²): 실제 값의 오르내림 중 모델이 설명하는 비율. 1에 가까울수록 좋고, 평균으로만 찍는 것보다 못하면 0보다 작다 */
export function rSquared(actual, predicted) {
  const mean = actual.reduce((s, y) => s + y, 0) / actual.length
  const total = actual.reduce((s, y) => s + (y - mean) ** 2, 0)
  if (total === 0) return 0
  const residual = actual.reduce((s, y, i) => s + (y - predicted[i]) ** 2, 0)
  return 1 - residual / total
}

/**
 * 목표 값을 특성들로 예측하는 선형회귀 모델을 학습하고 평가한다.
 * 목표·특성 중 빈칸이 있는 행은 학습·평가에서 빼고 그 수를 droppedRows로 알려 준다
 * (미션 2에서 결측치를 '유지'한 경우. 화면에서 "빈칸이 있는 N행은 빼고 학습했어요"로 안내).
 */
export function trainRegression(rows, { target, features, seed = DEFAULT_SEED, testRatio = 0.2 }) {
  if (!features.length) throw new Error('특성을 하나 이상 골라야 해요')
  const usable = rows.filter((r) => [target, ...features].every((c) => r[c] !== null && r[c] !== undefined))
  const { train, test } = trainTestSplit(usable, { seed, testRatio })

  const X = (set) => set.map((r) => features.map((f) => r[f]))
  const Y = (set) => set.map((r) => [r[target]])
  const model = new MLR(X(train), Y(train))

  const predictRows = (set) => model.predict(X(set)).map((p) => p[0])
  const testPred = predictRows(test)
  const testActual = test.map((r) => r[target])

  // weights: 특성마다 한 줄, 마지막 줄이 절편
  const w = model.weights.map((row) => row[0])
  return {
    target,
    features,
    seed,
    nTrain: train.length,
    nTest: test.length,
    droppedRows: rows.length - usable.length,
    coefficients: Object.fromEntries(features.map((f, i) => [f, round(w[i], 3)])),
    intercept: round(w[features.length], 3),
    mae: round(meanAbsoluteError(testActual, testPred)),
    rmse: round(rootMeanSquaredError(testActual, testPred)),
    r2: round(rSquared(testActual, testPred)),
    trainMae: round(meanAbsoluteError(train.map((r) => r[target]), predictRows(train))),
    samples: test.slice(0, 5).map((r, i) => ({ actual: r[target], predicted: round(testPred[i], 1) })),
    /** 새 값 넣어 예측하기: predict({ '맛 점수': 4, ... }) */
    predict: (input) => round(model.predict([features.map((f) => Number(input[f]))])[0][0], 1),
  }
}
