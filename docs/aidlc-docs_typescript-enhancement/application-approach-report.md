# AI-DLC 적용방식 보고서

**프로젝트:** vue3-pivottable TypeScript 고도화
**작성일:** 2026-04-05
**참조 보고서:** `project-goal-report.md`

---

## 1. 프로젝트 특성 분석

### 1.1 프로젝트 유형

| 구분 | 분류 | 근거 |
|------|------|------|
| 작업 유형 | Brownfield 리팩토링 | 기존 v1.4.0 라이브러리의 타입 고도화 |
| 산출물 | 오픈소스 라이브러리 | npm 배포, 외부 사용자 다수 |
| 변경 범위 | 타입 시스템 한정 | 런타임 동작 변경 없음 |
| 호환성 요구 | Semver minor 호환 | breaking change 금지 |

### 1.2 복잡도 평가

| 차원 | 수준 | 비고 |
|------|------|------|
| 규모 | 중 | src/ 약 4,669 LOC, 43 파일 |
| 구조 복잡성 | 중 | 3개 workspace, 6개 composable, 21개 컴포넌트 |
| 결합도 | 높음 | `utilities.ts` → composables → components 순 의존 |
| 변경 리스크 | 중 | 단위 테스트 없음, 타입 안전성이 유일한 안전망 |
| 이해도 | 높음 | 기존 코드베이스 파악 완료 |

### 1.3 통합 요구사항

- **workspace 패키지**: `lazy-table-renderer`, `plotly-renderer`가 루트 타입에 의존
- **공개 API**: `src/index.ts`의 export가 사용자 코드와 계약
- **빌드 파이프라인**: `vite-plugin-dts`로 d.ts 번들링, 변경 시 출력 검증 필요

### 1.4 품질 속성 우선순위

| 순위 | 속성 | 중요도 |
|------|------|--------|
| 1 | **타입 안전성(Type Safety)** | Critical — 본 작업의 핵심 목표 |
| 2 | **하위 호환성(Backward Compatibility)** | Critical — 기존 사용자 보호 |
| 3 | **유지보수성(Maintainability)** | High — 미래 리팩토링 대비 |
| 4 | **명확성(Clarity)** | High — 공개 타입은 self-documenting |
| 5 | **성능(Performance)** | Medium — 변경 없음, 기존 유지 |

### 1.5 제약 조건

- 단위 테스트가 없어 타입 검사(`tsc --noEmit`)와 빌드 성공이 유일한 회귀 방지 수단
- `any` 0건 목표 — `unknown` + 타입 가드, 제네릭 제약으로만 해결
- AI-DLC 볼트 사이클 단위로 진행, 각 볼트 종료 시 사용자 승인 필요

---

## 2. 설계 방법론 비교 및 선정

### 2.1 후보 방법론

#### A. Type-Driven Development (TyDD) — Top-Down

공개 타입 계약을 먼저 확정하고, 내부 구현이 그 계약을 만족하도록 역으로 리팩토링하는 방법론.

**장점**
- 사용자 API가 우선순위로 보장됨
- 공개 타입이 설계의 북극성 역할
- 하위 호환성 검증 용이

**단점**
- 상위 계약을 만족시키기 위해 하위 구현이 과도하게 복잡해질 수 있음
- 하위 구현 제약이 강해져 리팩토링 자유도 감소

#### B. Bottom-Up Refactoring (의존성 역순)

의존성 그래프의 leaf부터 시작해 안쪽으로 타입을 강화해가는 방법론.

**장점**
- 각 모듈이 독립적으로 완결됨
- 리팩토링 단위가 작고 위험도 낮음
- 지역 타입 추론이 자연스럽게 상위로 전파

**단점**
- 공개 API 형태가 후반에 결정됨
- 내부 최적화가 공개 계약에 부적합할 수 있음

#### C. Schema-First Design

모든 타입을 먼저 설계하고 일관된 타입 시스템 하에서 구현하는 방법론.

**장점**
- 타입 간 일관성 보장
- 전체 도메인 모델이 명확

**단점**
- 사전 설계 비용이 높음
- 브라운필드에서는 기존 구현과 충돌 가능

#### D. Hybrid: Contract-First + Dependency-Ordered

공개 타입 계약(`src/types/index.ts`)을 먼저 확정하고, 그 아래 구현은 의존성 역순(leaf → root)으로 리팩토링하는 혼합 방법론.

**장점**
- 공개 계약 보장 + 내부 리팩토링 안정성 확보
- 각 단계가 볼트 사이클과 자연스럽게 매핑
- 브라운필드 리팩토링에 최적화

**단점**
- 초기 계약 설계에 시간 투자 필요
- 계약과 구현 간 불일치 발생 시 역추적 비용

### 2.2 비교 매트릭스

| 기준 | TyDD | Bottom-Up | Schema-First | Hybrid |
|------|------|-----------|--------------|--------|
| 공개 API 보장 | ⬤ | ◐ | ⬤ | ⬤ |
| 리팩토링 안정성 | ◐ | ⬤ | ○ | ⬤ |
| 볼트 사이클 적합성 | ◐ | ⬤ | ○ | ⬤ |
| 하위 호환성 | ⬤ | ◐ | ⬤ | ⬤ |
| 사전 설계 비용 | 중 | 저 | 고 | 중 |
| 브라운필드 적합성 | 중 | 고 | 저 | 고 |

### 2.3 선정: **Hybrid (Contract-First + Dependency-Ordered)**

**선정 근거:**

1. **공개 API 계약이 최우선 목표**: 프로젝트 목적이 "사용자에게 신뢰할 수 있는 타입 제공"이므로, 공개 타입을 먼저 확정해야 함
2. **단위 테스트 없는 환경**: 의존성 역순 리팩토링이 안전망 역할 (leaf가 먼저 타입 안정화되면 상위 리팩토링 시 오류 전파 조기 감지)
3. **볼트 사이클과 매핑 용이**: 공개 계약 → 유틸리티 → composable → 컴포넌트 순으로 자연스럽게 분할
4. **브라운필드 특화**: 기존 구현을 보존하면서 계약 경계에서 타입 강화

---

## 3. 아키텍처 패턴 비교 및 선정

### 3.1 후보 패턴

#### A. Big-Bang 리팩토링

한 번에 모든 파일을 수정하고 strict 모드를 켜는 방식.

**장점:** 빠른 완료, 일관성 확보
**단점:** 리스크 매우 높음, 롤백 어려움, 리뷰 부담 큼

#### B. Phased Refactoring (계층별 단계적 전환)

관심사(concern) 단위로 분할하여 순차적으로 진행하는 방식.

**장점:** 각 단계 검증 가능, 점진적 안정화
**단점:** 총 기간 증가, 단계 간 의존성 관리 필요

#### C. Strangler Fig Pattern

신규 타입 시스템을 구축하고 기존 코드를 점진적으로 마이그레이션하는 방식.

**장점:** 기존 코드 보호
**단점:** 라이브러리 리팩토링에는 과도, 이 프로젝트에 부적합

#### D. Incremental Strict (파일 단위 strict 전환)

`// @ts-strict-ignore` 등으로 파일 단위로 strict를 점진 적용하는 방식.

**장점:** 파일별 독립 작업 가능
**단점:** 중간 상태가 길어짐, 일관성 저하

### 3.2 선정: **Phased Refactoring (계층별 단계적 전환)**

**선정 근거:**

1. **볼트 사이클 적합성**: AI-DLC의 볼트(수시간~수일 단위)와 자연스럽게 매핑
2. **검증 가능성**: 각 계층 완료 시 `pnpm typecheck` + `pnpm build`로 검증
3. **리스크 관리**: 단계별 롤백 가능, 중간 상태가 각각 안정적
4. **리뷰 부담 분산**: PR 단위가 작아 리뷰 품질 향상
5. **브라운필드 현실**: Big-Bang은 단위 테스트 없는 환경에서 위험

### 3.3 계층 구조

```
[Layer 5] Vue Components (.vue)
      ↑ 의존
[Layer 4] Composables (src/composables/)
      ↑ 의존
[Layer 3] Helpers & Utilities (src/helper/, src/utils/)
      ↑ 의존
[Layer 2] Public Types (src/types/index.ts)
      ↑ 의존
[Layer 1] TypeScript Config (tsconfig.json, ESLint)
```

**리팩토링 순서:** Layer 1 → Layer 2 → Layer 3 → Layer 4 → Layer 5 → 패키지 (workspace)

---

## 4. AI-DLC 단계별 적용 계획

### 4.1 Inception Phase

**목표:** 작업 단위(Unit) 분해 및 설계 확정

**활동:**

| Unit | 산출물 | 검증 방법 |
|------|--------|-----------|
| Unit 1: 타입 카탈로그 작성 | 134건 any의 의도별 분류, 대체 타입 설계 | 설계 리뷰 |
| Unit 2: 공개 타입 계약 설계 | `AggregatorFn`, `SorterFn`, `FilterValue`, `PivotRecord` 등 타입 명세 | 타입 시그니처 검토 |
| Unit 3: ESLint 규칙 정의 | `no-explicit-any: error` 활성화 설정 | 설정 파일 검토 |
| Unit 4: 단계별 플랜 확정 | 5개 레이어 × 볼트 단위 분해 계획 | plan.md 작성 및 승인 |

**산출물:** 타입 카탈로그 문서, 공개 타입 설계서, 계층별 작업 플랜

### 4.2 Construction Phase

**볼트 사이클 구조:**

각 볼트는 다음 패턴을 따른다:
1. **계획** → 2. **사용자 승인** → 3. **실행** → 4. **검증(`typecheck` + `build`)** → 5. **리뷰**

| 볼트 | 계층 | 범위 | 예상 규모 |
|------|------|------|-----------|
| Bolt 1 | Layer 1 | tsconfig strict 활성화 + ESLint 규칙 | 2~3 파일 |
| Bolt 2 | Layer 2 | `src/types/index.ts` 공개 타입 재설계 | 1 파일 |
| Bolt 3 | Layer 3-a | `src/helper/utilities.ts` 타입 강화 | 1 파일 (최대 규모) |
| Bolt 4 | Layer 3-b | `src/helper/defaultProps.ts`, `src/utils/performance.ts` | 2 파일 |
| Bolt 5 | Layer 4-a | `usePropsState.ts`, `useProvidePivotData.ts` | 2 파일 |
| Bolt 6 | Layer 4-b | 나머지 composables | 4 파일 |
| Bolt 7 | Layer 5-a | `pivottable-ui/` 컴포넌트 | 7 파일 |
| Bolt 8 | Layer 5-b | `pivottable/` 컴포넌트 | 14 파일 |
| Bolt 9 | Workspace | `lazy-table-renderer`, `plotly-renderer` | 2 패키지 |
| Bolt 10 | 문서화 | README 업데이트, 타입 사용 예시 | 1~2 파일 |

**각 볼트 완료 조건:**
- `pnpm typecheck` 통과
- `pnpm build` 성공 (dist/types/*.d.ts 생성)
- 해당 범위에서 `any` 사용 0건
- ESLint 규칙 위반 0건

### 4.3 Operations Phase

**목표:** 재발 방지 및 품질 유지

**활동:**

| 항목 | 내용 |
|------|------|
| CI 통합 | GitHub Actions `ci` job에 `typecheck` 이미 포함, strict 모드 적용 확인 |
| ESLint 강제 | pre-commit 훅(lint-staged)에서 `no-explicit-any` 규칙 동작 확인 |
| 타입 커버리지 모니터링 | 후속 PR에서 any 재유입 차단 |
| 문서 유지 | 타입 사용 예시를 README에 반영 |
| 후속 작업 연결 | 단위 테스트(`feature/unit-testing`)에서 강화된 타입 활용 |

---

## 5. 리스크 및 대응 전략

| 리스크 | 가능성 | 영향 | 대응 |
|--------|--------|------|------|
| utilities.ts 리팩토링 중 런타임 동작 변경 | 중 | 고 | App.vue로 수동 smoke test, 변경 최소화 |
| 공개 타입 변경이 사용자 코드 깨뜨림 | 저 | 고 | Hybrid 방법론으로 계약 선확정, union 확장만 허용 |
| 볼트 길어짐(Layer 5) | 중 | 중 | 컴포넌트 그룹별 분할, 중간 커밋 |
| ESLint 설정 충돌 | 저 | 저 | 단계별 적용, plugin 버전 호환 확인 |
| 패키지 간 타입 의존성 깨짐 | 중 | 중 | workspace 레이어를 마지막 볼트로 배치 |

---

## 6. 성공 측정 지표

| 지표 | 측정 방법 | 목표 |
|------|-----------|------|
| 타입 엄격도 | `tsconfig.json` 검사 | `strict: true` |
| any 개수 | `grep ': any\|as any\|Record<string, any>'` | 0건 |
| 빌드 성공 | `pnpm build` | 0 error |
| 타입 검사 | `pnpm typecheck` | 0 error |
| ESLint | `pnpm lint` | 0 error (`no-explicit-any` 포함) |
| 호환성 | 기존 예제(App.vue) 동작 확인 | 수동 검증 통과 |
| 볼트 완수 | plan.md 체크박스 | 100% |

---

## 7. 다음 단계

보고서 승인 후 **프롬프트 3 (폴더/프롬프트 생성)** 단계에서:

1. `docs/aidlc-docs_typescript-enhancement/plan.md` 생성 (10개 볼트 체크리스트)
2. `docs/aidlc-docs_typescript-enhancement/prompts/` 폴더에 각 볼트별 Claude Code 프롬프트 생성
3. `inception/`, `construction/`, `operations/` 하위 폴더 생성
4. 프롬프트 사용 가이드(`prompts/README.md`) 작성
