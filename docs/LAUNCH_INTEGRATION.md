# Boxer Rush 출시 연동 기준

2026-12-14 기준. 웹 빌드는 외부 SDK 없이 동작한다. 앱이나 호스팅 페이지가 `window.BoxerSDK`를 제공하면 분석·광고·상점 기능을 연결할 수 있다. 실제 스토어와 계정 서버는 미연동 상태다.

## SDK 계약

```js
window.BoxerSDK = {
  track(name, event) {},            // 분석 이벤트 전달 (Firebase, AppsFlyer 등)
  ads: {
    ready() { return true },        // 보상형 광고를 지금 보여 줄 수 있는지
    async showRewarded(placement) { return true }  // 끝까지 봤으면 true
  }
}
```

- `track`이 없어도 게임은 마지막 300개 이벤트를 localStorage `boxer-analytics`에 쌓는다. 연동 전 QA와 디버깅에 쓴다.
- `ads.ready()`가 true일 때만 광고 버튼이 나온다. 지금 광고 위치는 오프라인 보상 2배(`offline_double`) 하나다.

## 상점과 결제

기본 배포본은 상품을 보여 주고 구매 버튼에 **결제 연동 전**을 표시한다. 아래 계약을 충족하는 호스트를 연결한 경우에만 스토어 가격과 구매 버튼이 활성화된다. 현 버전은 실제 스토어 상품 등록, 실결제, 서버 영수증 검증을 수행하지 않는다.

| 호스트 상품 키 | 상품 | 지급 규칙 |
|---|---|---|
| `blu.stones.10` | 제련석 보급 | 제련석 10개 |
| `blu.gear.choice` | 장비 선택권 | 누적 제작 4회부터 구매 가능. 현재 대장간에서 해금한 등급과 미보유 장비 중 1개를 골라 비교 후 장착한다. 제작 횟수에는 합산하지 않는다. |
| `blu.raid.30days` | 레이드 월정액 30일 | 적용 중 매일 무료 레이드 2회와 루비 추가 입장 한도 3회를 더한다. 다음 날부터 한국 시간 자정 기준으로 일일 정산에 제련석 5개를 추가한다. |
| `blu.growth.1to5` | 챕터 성장 패스 | 1-1~1-5에 최초 진입할 때 각 제련석 5개, 1-5에 장비 선택권 1장을 추가한다. 지난 진도도 소급해 수령하고 승급 후에도 수령 기록을 유지한다. |

### 호스트가 제공할 함수

- `window.BoxerSDK.iap.getProduct(productId)`는 스토어에서 읽은 `{productId, localizedPrice}`를 Promise로 반환한다. 상품 키와 요청이 일치하고 해당 국가의 통화 표시를 포함한 가격 문자열이 있을 때만 구매를 허용한다. 게임에서 임의로 가격을 만들지 않는다.
- `window.BoxerSDK.iap.buy(productId)`는 스토어 결제창과 서버 검증을 담당한다. 계정과 주문을 서버에서 확인해 승인한 경우에만 `{status: 'approved', verified: true, productId, orderId, expiresAt}`를 Promise로 반환한다. 상품 키는 요청과 같아야 하며 `orderId`는 모든 상품을 통틀어 고유하고 비어 있지 않은 문자열이다. `expiresAt`은 UTC Unix 밀리초 단위의 만료 시각이다. 월정액은 필수이고 만료가 없는 상품은 이 필드를 생략한다.
- 취소한 경우 `{status: 'cancelled'}`, 아직 승인되지 않은 경우 `{status: 'pending'}`을 반환한다. 예외, 미승인, 만료, 누락, 중복 응답은 지급하지 않는다. 다른 탭으로 이동해도 한 번에 한 건만 요청한다.
- 게임은 처리한 주문 ID를 `s.store.paidOrders`에 저장해 같은 저장에서 재지급을 막는다. 영수증 원문이나 결제 토큰을 저장하거나 분석 이벤트로 보내지 않는다. 브라우저 저장만으로는 기기 변경, 세이브 복원, 동시 접속 시의 중복 지급을 막을 수 없다. 실제 서비스에서는 계정별 주문 원장과 보상을 서버에서 함께 기록하고 영수증 검증, 재시도 및 미지급 복원, 취소·환불·월정액 만료를 처리해야 한다.
- `npm run build:dev` 후 `?qa`로 접속하면 스토어 호출을 생략하고 별도 확인창에서 테스트 지급만 수행한다. 실제 주문과 테스트 주문의 이벤트를 분리하며 테스트 지급 코드는 배포본에서 제거한다. 테스트는 실제 진행과 분리된 프로필을 사용한다.
- `node work/tools/test-shop.mjs`는 임시 Chrome 프로필에서 모의 SDK만 사용한다. 가격 미조회, 주문 상태, 상품 불일치, 만료, 동시 클릭, 중복 응답과 재접속, 장비 비교·장착, 패스 소급 수령, QA 격리를 검증한다.

## 이벤트 목록

돌파 이벤트의 `stage`는 격파한 스테이지의 누적 순번(1~100)이고 `chapter`는 해당 지역 번호(1~20)다. `first`로 최초 돌파와 승급 후 재돌파를 구분한다.

모든 이벤트에 `ts`, `session`, `stage`, `wave`, `prestige`가 붙는다.

| 이벤트 | 시점 | 추가 값 |
|---|---|---|
| session_start | 게임 시작 | away(초), power, gold |
| offline_reward | 오프라인 보상 지급 | seconds, kills |
| tutorial_step | 안내 단계 완료 | step |
| stage_clear | 중간 보스 처치 | stage, chapter, seconds, first |
| chapter_clear | 챕터 보스 처치 | stage, chapter, seconds, first |
| boss_fail | 보스 실패 | reason, power, need |
| stat_milestone | 공격·체력 25레벨 배율 돌파 | stat, level |
| skill_upgrade | 스킬 강화 | skill(고정 키), level |
| slot_enhance | 장비 부위 강화 | slot, level, cost |
| prestige | 승급 | runMax, gain, total |
| content_start / content_finish | 레이드·한계 돌파·던전·허수아비 | mode, paid / won |
| shop_purchase | 검증된 상점 상품 지급 | item(호스트 상품 키) |
| shop_test_grant | 개발 빌드 테스트 지급 | product |
| ad_request / ad_reward / ad_cancel / ad_error | 보상형 광고 | placement |

출시 전 대시보드에서 먼저 볼 지표는 튜토리얼 단계별 이탈, 첫 보스 실패율, 챕터별 도달 시간, 첫 승급까지 걸린 시간, 광고 시청률이다.

## 남은 연동

| 항목 | 현재 | 다음 작업 |
|---|---|---|
| 앱 빌드 | Capacitor 8.6.3 Android 프로젝트 생성 (docs/ANDROID_BUILD.md) | Android Studio에서 기기 빌드, 저사양 성능 측정, 앱 ID 확정 |
| 앱 화면 대응 | 노치·홈 바 여백(`viewport-fit=cover`, safe-area), 뒤로 가기(창 닫기 → 절전 해제 → 두 번 눌러 종료), 시작 화면(`#bootSplash`) | 기기에서 여백과 뒤로 가기 동작 확인 |
| 오류 수집 | 스크립트 오류와 처리되지 않은 Promise 거부를 `client_error` 이벤트로 기록(세션당 5건) | BoxerSDK.track을 Crashlytics 등으로 연결 |
| 분석 | 이벤트 훅과 로컬 큐 | BoxerSDK.track을 Firebase Analytics와 AppsFlyer로 연결 |
| 광고 | 보상형 광고 훅 1곳 | AdMob 또는 AppLovin MAX 연결, 광고 위치 추가(보스 재도전, 상점 무료 상자) |
| 결제 | 호스트 가격·승인 응답 처리와 모의 SDK 테스트 | 실 스토어 상품 등록, 서버 검증과 지급 원장, 구매 복원 |
| 저장 | localStorage, 6회마다 백업 사본 | 계정과 서버 저장(Firebase/PlayFab), 서버 시간으로 일일 초기화와 오프라인 보상 검증 |
| 확률 공개 | 상점의 ‘제작 확률’과 메뉴의 ‘확률 정보’ | 확률형 상품을 추가하면 같은 화면에 반영 |
| 약관 | 없음 | 이용약관, 개인정보처리방침 |

## 빌드 종류

- `npm run build`: 릴리스 빌드(outputs/boxer-rush.html). 테스트용 `?qa` 훅을 뺀다. 스토어와 공유용은 이 빌드만 쓴다.
- `npm run build:dev`: 개발 빌드(outputs/boxer-rush-dev.html, Git 제외). 주소에 `?qa`를 붙이면 `window.boxerQA`가 열린다.

## 안정성 규칙

- 레이드나 한계 돌파 중에 페이지를 닫거나 새로고침하면 다음 시작 때 입장 비용(무료 횟수, 루비 100, 티켓)을 한 번 돌려준다.
- 저장은 6번에 한 번 `boxer-chapters-v2-backup`에 사본을 남긴다. 본 저장을 읽지 못하면 사본에서 불러온다.
- 탭을 숨겼다가 돌아오면 숨긴 시간만큼 오프라인 보상을 준다.
- 확률 정보 화면의 문구는 실제 추첨 코드와 같은 수치를 쓴다. 사냥 장비 드롭과 소환권 문구를 제거하고 대장간 등급별 확률과 추가 제련을 안내한다. 추첨 규칙을 바꾸면 `oddsLines()`도 함께 고친다.
