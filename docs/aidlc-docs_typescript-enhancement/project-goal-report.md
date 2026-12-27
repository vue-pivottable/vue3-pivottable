# 프로젝트 목적/목표 보고서

**프로젝트명:** vue3-pivottable TypeScript 고도화
**작업 유형:** 리팩토링 (Brownfield)
**작성일:** 2026-04-05
**대상 브랜치:** `feature/typescript-enhancement`

---

## 1. 배경

vue3-pivottable은 Vue 3 기반 피벗 테이블 오픈소스 라이브러리로, 현재 v1.4.0까지 릴리스되었으며 pnpm 모노레포 구조(핵심 패키지 + lazy-table-renderer + plotly-renderer)로 운영되고 있다.

프로젝트는 이미 TypeScript로 상당 부분 마이그레이션되어 있다. 전체 43개 파일 중 21개가 `.ts`, 21개가 `.vue`, 1개만 `.js`이며, Vue 컴포넌트 대부분이 `<script setup lang="ts">`와 `defineProps<T>()` 패턴을 사용한다. 타입 선언(`vite-plugin-dts`)과 공개 타입 export(`src/types/index.ts`)도 정비되어 있다.

그러나 **핵심 타입 안전성을 저해하는 구조적 문제**가 남아있다. `tsconfig.json`의 `strict: false` 설정과, 데이터 변환 알고리즘을 담은 `utilities.ts`(약 1,001줄)를 중심으로 `any` 사용이 92건 집중되어 있어, 라이브러리 사용자가 신뢰할 수 있는 타입 계약을 제공하지 못하고 있다.

이번 작업은 **오픈소스 라이브러리로서의 타입 품질을 production-grade 수준으로 끌어올리는 것**을 목표로 한다.

---

## 2. 현재 상태 분석

### 2.1 파일 구성

| 항목 | 수치 |
|------|------|
| 전체 소스 파일 | 43개 |
| .ts 파일 | 21개 (49%) |
| .vue 파일 | 21개 (49%) |
| .js 파일 | 1개 (2%) |
| 총 LOC (src/) | 약 4,669줄 |

### 2.2 TypeScript 엄격도 설정

```json
{
  "strict": false,                      // CRITICAL: 전체 strict 비활성
  "strictNullChecks": true,             // 개별 활성
  "strictBindCallApply": true,          // 개별 활성
  "strictPropertyInitialization": true, // 개별 활성
  "noImplicitAny": true,                // 개별 활성
  "noUnusedLocals": true,
  "noUnusedParameters": true
}
```

`strict: false`가 핵심 문제다. 개별 옵션은 켜져 있지만 `strictFunctionTypes`, `alwaysStrict`, `useUnknownInCatchVariables` 등이 비활성 상태로 남아 있다.

### 2.3 `any` 사용 현황 (총 134건)

| 패턴 | 건수 | 영향 파일 수 |
|------|------|--------------|
| `: any` 주석 | 92 | 12개 |
| `as any` 캐스팅 | 25 | 6개 |
| `Record<string, any>` | 17 | 6개 |

### 2.4 핫스팟 파일

| 우선순위 | 파일 | `: any` | `as any` | 비고 |
|----------|------|---------|----------|------|
| 🔴 Critical | `src/helper/utilities.ts` | 27 | 15 | 1001줄, 레거시 알고리즘 |
| 🟠 High | `src/composables/usePropsState.ts` | 19 | 2 | 제네릭 기반이나 내부 any |
| 🟠 High | `src/composables/useProvidePivotData.ts` | 17 | 0 | rowKey/colKey `any[][]` |
| 🟡 Medium | `src/types/index.ts` | 7 | 0 | 공개 타입 계약 |
| 🟡 Medium | `src/helper/defaultProps.ts` | 0 | 0 | `Record<string, any>` 4건 |
| 🟡 Medium | `src/components/pivottable-ui/VPivottableUi.vue` | 4 | 5 | 내부 상태 관리 |

### 2.5 패키지별 상태

- **핵심 패키지(`src/`)**: `strict: false` 상속, any 집중
- **lazy-table-renderer**: 루트 tsconfig 상속, 독자 타입 검증 없음
- **plotly-renderer**: 루트 tsconfig 상속, 독자 타입 검증 없음

### 2.6 공개 타입 계약의 문제점

`src/types/index.ts` 중 주요 문제:

- `data: any` — 가장 핵심 prop이 완전히 untyped
- `sorters?: any`, `derivedAttributes?: any` — 확장 지점이 untyped
- `tableColorScaleGenerator?: (...args: any[]) => any` — 시그니처 누락
- `valueFilter?: Record<string, any>` — 필터 구조 불명확

라이브러리 사용자가 IDE 자동완성이나 타입 검증 혜택을 받지 못한다.

---

## 3. 목적

**vue3-pivottable이 제공하는 공개 타입 계약을 강화하고, 내부 구현의 타입 안전성을 production-grade 수준으로 고도화한다.**

### 세부 목적

1. **사용자 경험 개선**: 라이브러리 사용자가 IDE에서 정확한 자동완성과 타입 오류 감지를 받을 수 있도록 공개 타입을 명확히 한다.
2. **유지보수성 향상**: 내부 any를 제거하여 리팩토링/기능 추가 시 타입 검사가 안전망 역할을 하도록 한다.
3. **신뢰성 확보**: strict 모드 전환으로 null/undefined 관련 버그, 암묵적 any, 함수 타입 불일치 등을 구조적으로 차단한다.
4. **테스트 기반 마련**: 이후 진행될 단위 테스트 작업의 전제 조건인 명확한 타입 계약을 확립한다.

---

## 4. 목표

### 4.1 정량 목표

| 지표 | 현재 | 목표 |
|------|------|------|
| `strict` 모드 | `false` | `true` |
| `: any` 사용 | 92건 | **0건** |
| `as any` 캐스팅 | 25건 | **0건** |
| `Record<string, any>` | 17건 | **0건** |
| `@ts-ignore` / `@ts-nocheck` | 0건 | 0건 (유지) |
| 공개 타입 export | 최소 | Aggregator, Sorter, Filter, Record 등 완비 |
| 패키지 tsconfig strict | 상속 false | 개별 strict:true |
| ESLint `no-explicit-any` | 미적용 | error 규칙 활성화 |

### 4.2 정성 목표

- `src/types/index.ts`의 모든 필드가 구체 타입으로 정의됨
- `utilities.ts`의 데이터 변환 로직이 제네릭 기반으로 재설계됨
- 모든 composable이 구체 타입 제약(constraint)을 가진 제네릭으로 재작성됨
- Vue 컴포넌트의 props가 공개 타입 계약을 참조하도록 일관성 확보
- 사용자 문서/README에 타입 사용 예시 추가

### 4.3 제외 범위 (Out of Scope)

- 런타임 동작 변경 (타입만 고도화, 기능 추가/변경 없음)
- 단위 테스트 작성 (별도 브랜치 `feature/unit-testing`에서 진행)
- Storybook 구축 (별도 브랜치 `feature/storybook-setup`에서 진행)
- API 시그니처 breaking change (semver minor 선에서 호환성 유지)

---

## 5. 기대 효과

| 측면 | 효과 |
|------|------|
| **사용자** | IDE 자동완성/타입 오류 감지로 개발 생산성 증가, 잘못된 사용 조기 발견 |
| **기여자** | 리팩토링 시 타입 검사 안전망, 기여 장벽 감소 |
| **유지보수** | 리그레션 방지, 함수 시그니처 변경 시 영향 범위 자동 추적 |
| **품질** | null/undefined 관련 런타임 에러 감소, 테스트 대상 명확화 |
| **신뢰도** | production-grade 타입 계약으로 오픈소스 신뢰성 제고 |

---

## 6. 성공 기준

1. `pnpm typecheck`가 `strict: true`에서 0 error로 통과
2. `: any` / `as any` / `Record<string, any>` 사용 **0건**
3. ESLint `@typescript-eslint/no-explicit-any` 규칙 error로 활성화되어 재발 방지
4. 모든 공개 export 타입이 `src/types/index.ts`에서 정의됨
5. 기존 `pnpm build` 성공, dist/types/*.d.ts 생성 확인
6. breaking change 없이 기존 사용자 코드 호환 (major 버전 증가 불필요)
7. 새 타입을 활용한 사용 예시 문서 추가
8. `unknown` + 타입 가드 패턴으로 동적 데이터 처리 일관성 확보

---

## 7. 제약 조건

- **호환성**: 기존 사용자 API를 깨지 않는다 (semver minor 범위 내).
- **점진적 적용**: strict 전환으로 발생하는 에러를 단계별로 해결한다.
- **테스트 없음 환경**: 현재 단위 테스트가 없으므로 빌드 성공과 수동 검증으로 회귀 방지.
- **모노레포 일관성**: 루트와 2개 패키지 모두 동일한 strict 정책을 적용한다.
- **any 금지 원칙**: 동적 데이터는 `unknown` + 타입 가드, 제네릭 제약, 유니온 타입으로 해결. `any` 사용 금지(예외 없음).
