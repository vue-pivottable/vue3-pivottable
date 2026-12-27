/**
 * 성능 최적화를 위한 유틸리티 함수들
 */

/**
 * 함수 호출을 지연시키는 debounce 함수
 * @param func 실행할 함수
 * @param delay 지연 시간 (밀리초)
 * @returns debounced 함수
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  delay: number
): T & { cancel: () => void } {
  let timeoutId: ReturnType<typeof setTimeout> | null = null

  const debounced = function (this: unknown, ...args: Parameters<T>) {
    if (timeoutId !== null) {
      clearTimeout(timeoutId)
    }

    timeoutId = setTimeout(() => {
      func.apply(this as ThisParameterType<T>, args)
      timeoutId = null
    }, delay)
  } as T & { cancel: () => void }

  // cancel 메서드 추가
  debounced.cancel = () => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId)
      timeoutId = null
    }
  }

  return debounced
}

/**
 * 두 배열이 동일한지 비교 (shallow)
 */
export function arraysEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false
  }
  return true
}

/**
 * 두 객체가 동일한지 비교 (deep)
 */
export function isEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true

  if (a == null || b == null) return false

  if (typeof a !== 'object' || typeof b !== 'object') return false

  const objA = a as Record<string, unknown>
  const objB = b as Record<string, unknown>
  const keysA = Object.keys(objA)
  const keysB = Object.keys(objB)

  if (keysA.length !== keysB.length) return false

  for (const key of keysA) {
    if (!keysB.includes(key)) return false
    if (!isEqual(objA[key], objB[key])) return false
  }

  return true
}