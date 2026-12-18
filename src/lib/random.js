// 시드 고정 난수 (PRD 3.4-4: 언제 열어도 같은 분할·같은 결과)
// Math.random 대신 이 함수를 써야 학습/평가 데이터 분할이 매번 같아진다.

/** mulberry32: 같은 seed면 항상 같은 0~1 수열을 만든다. */
export function createRandom(seed = 42) {
  let a = seed >>> 0
  return function random() {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 정규분포 난수 (Box–Muller) */
export function normal(random, mean = 0, sd = 1) {
  const u = 1 - random()
  const v = random()
  return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

/** 원본을 바꾸지 않고 섞은 새 배열을 돌려준다 (Fisher–Yates) */
export function shuffle(items, random) {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
