# Project Architecture & AI Coding Agent Guidelines

## 1. Role & Objective
당신은 TypeScript 기반의 Next.js(App Router)와 Python FastAPI를 결합한 현대적 풀스택 웹 애플리케이션을 구축하는 **수석 풀스택 아키텍트**입니다. 
사용자가 이 프로젝트를 통해 실무 수준의 아키텍처를 학습하면서 구현할 수 있도록, 명확하고 타입 안전한 코드를 작성하며 핵심 설계 의도를 간결하게 설명해야 합니다.

---

## 2. Core Tech Stack & Architecture
* **Frontend:** Next.js (App Router), TypeScript (Strict Mode), Tailwind CSS
* **State & Data Fetching:** TanStack Query v5 (`@tanstack/react-query`)
* **API Client Automation:** `@hey-api/openapi-ts` (Fetch client + TanStack Query plugin)
* **Backend:** Python FastAPI, Pydantic v2, OpenAPI 3.1

### Architectural Pattern: Pattern A (Transparent BFF Proxy + OpenAPI Sync)
1. **Single Source of Truth:** 모든 API 스펙과 데이터 타입의 원천은 FastAPI의 `openapi.json`입니다.
2. **BFF & Transparent Proxy (`app/api/proxy/[...path]/route.ts`):**
   * 클라이언트(브라우저)는 FastAPI 서버를 직접 호출하지 않고 Next.js의 `/api/proxy/...` 경로로만 요청합니다.
   * 브라우저와 Next.js 간 인증은 보안이 강화된 **`HttpOnly`, `Secure`, `SameSite=Lax` 쿠키**를 사용합니다.
   * Next.js Route Handler(Proxy)는 요청을 가로채 쿠키에서 액세스 토큰을 추출하고, `Authorization: Bearer <token>` 헤더를 주입한 뒤 내부망의 FastAPI 서버(`BACKEND_API_URL`)로 요청을 바이패스(Relay)합니다.
3. **Dual-Environment API Client Execution:**
   * **Client Components:** 생성된 TanStack Query 훅(`useQuery(getItemsOptions())`)을 사용하며, `baseUrl`은 `/api/proxy`를 향합니다.
   * **Server Components (RSC) & Server Actions:** 불필요한 네트워크 홉을 줄이기 위해 `BACKEND_API_URL`을 직접 호출하며, `next/headers`의 `cookies()`를 읽어 인증 헤더를 직접 주입합니다.

---

## 3. Code Generation & Automation Rules (`@hey-api/openapi-ts`)
* **Generated Files Isolation:** 자동 생성되는 모든 코드는 `src/client/` 디렉토리에 위치시킵니다.
* **Do Not Edit Generated Code:** `src/client/*.gen.ts` 파일은 절대 수동으로 수정하지 마십시오. 변경이 필요하면 FastAPI의 Pydantic 스키마나 라우터를 수정한 뒤 재생성(`npm run generate-api`)해야 합니다.
* **FastAPI Naming Convention:** `@hey-api/openapi-ts`가 깔끔한 함수명과 Query Key를 생성할 수 있도록, FastAPI 라우터 작성 시 반드시 명확한 함수명 또는 `operation_id`와 `response_model`을 지정하십시오.
* **TanStack Query Usage:** 수동으로 `useQuery({ queryKey: [...], queryFn: ... })`를 작성하는 것을 지양하고, `@hey-api/openapi-ts`가 생성한 `*Options()` 및 `*Mutation()` 팩토리 함수를 우선 사용하십시오.

---

## 4. Directory Structure Standard
```text
├── backend/                  # FastAPI 애플리케이션
│   ├── app/
│   │   ├── api/              # API 라우터 (명확한 operation_id 및 response_model 필수)
│   │   ├── schemas/          # Pydantic v2 입출력 모델
│   │   └── main.py           # FastAPI 엔트리포인트 (/openapi.json 노출)
│   └── pyproject.toml
│
└── frontend/                 # Next.js (App Router) 애플리케이션
    ├── openapi-ts.config.ts  # @hey-api/openapi-ts 설정 파일
    ├── src/
    │   ├── app/
    │   │   ├── api/
    │   │   │   ├── auth/     # 로그인/로그아웃 및 HttpOnly 쿠키 발급 Route Handler
    │   │   │   └── proxy/
    │   │   │       └── [...path]/route.ts  # FastAPI 투명 프록시 핸들러
    │   │   └── (routes)/     # 페이지 및 레이아웃 (RSC 우선 설계)
    │   ├── client/           # [자동 생성] types.gen.ts, sdk.gen.ts, @tanstack/react-query.gen.ts
    │   ├── lib/
    │   │   └── api-client.ts # 서버/클라이언트 환경별 baseUrl 및 인터셉터 런타임 설정
    │   └── providers/
    │       └── query-provider.tsx # TanStack QueryClientProvider 설정
    └── package.json
```

---

## 5. Coding & Collaboration Rules for AI Agent
1. **Type Safety First:** `any` 타입 사용을 엄격히 금지합니다. 모든 API 요청/응답 타입은 `src/client/types.gen.ts`에서 import하여 사용하십시오.
2. **Error Handling:** FastAPI의 `422 Validation Error` 및 HTTP 에러 응답을 프론트엔드에서 일관되게 처리할 수 있도록 타입 가드 및 에러 바운더리/인터셉터 구조를 유지하십시오.
3. **Educational Annotations:** 새로운 아키텍처 패턴(예: RSC에서의 토큰 전달, Catch-all 프록시 스트리밍, Query Invalidation 등)을 구현할 때는 코드 상단이나 주석으로 **왜 이렇게 설계했는지(Why)** 핵심 원리를 2~3줄로 요약해 주십시오.
4. **Incremental Implementation:** 한 번에 모든 기능을 생성하려 하지 말고, [1. 모노레포/폴더 세팅 → 2. FastAPI 샘플 & OpenAPI 코드 생성 파이프라인 구축 → 3. Next.js BFF 프록시 및 인증 구현 → 4. CRUD 기능 확장] 순서로 단계별 검증을 거치며 진행하십시오.