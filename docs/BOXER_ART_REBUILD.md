# Boxer Rush 리소스 교체 목록

2026-12-01 · BLU 플레이테스트의 실제 게임 화면 기준

## 신규 아트 목록

| 항목 | 수량 | 내용 | 사용처 |
|---|---:|---|---|
| 지면 | 4 | 초원, 침엽수림, 습지, 붉은 협곡 | 카메라 이동 시 지역별 지면 |
| 길 표면 | 1 | 쇄석과 마모가 섞인 흙길 | 기존 전투 경로 위의 길 |
| 지역 환경물 | 12 | 초원 꽃·돌·열매 관목, 숲 전나무·그루터기·고사리, 습지 갈대·연잎·고목, 협곡 붉은 바위·뼈·선인장 | 지역별 길 바깥 배치 |
| 보스·콘텐츠 배경 | 6 | 골든 챔피언 링, 스크랩 콜로서스 고철 야드, 레이드 링, 재료 던전, 한계 돌파 링, 허수아비 체육관 | 각 전투 모드 |
| 전투 스프라이트 | 15 | 기본 복서, 청뢰·자홍·황금 복서, 후드 브롤러·학생, 골든 챔피언·스크랩 콜로서스, 골드·장비·대장간 고블린, 이계 보상 몬스터·침입자, 레이드 수비·공략 동료 | 전투, 공격·이동·피격, 퇴장 연출 |
| 초상화 | 6 | 기본 및 전직 복서 4종, 챕터 보스 2종 | HUD, 훈련, 전직·스킨, 보스 정보 |
| 전투 효과 | 16 | 기본 타격, 훅, 돌진, 어퍼컷, 카운터, 충격파, 가드, 회피, 갑옷 파괴, 표식, 빈틈, 장비 빔, 레벨업, 조우, 치명타, 다운 | Canvas 전투 위의 알파 이미지와 기존 타이밍 |
| 스킬 아이콘 | 80 | 액티브 32종, 패시브 48종 | HUD, 스킬 조합, 장착·육성·전직 |
| 메뉴·능력치·기구·재화 아이콘 | 20 | 상점·훈련·가방·스킬·콘텐츠·던전, 공격·방어·체력·회피·치명 피해·치명 확률, 샌드백·바벨·러닝머신·대장간, 골드·금속·루비·티켓 | 하단 메뉴, 성장, 훈련, 재화 표시 |
| 콘텐츠·상품 카드 | 8 | 훈련·챔피언 패키지, 오늘의 보급, 파티 레이드, 재료 던전, 한계 돌파, 허수아비, 레이드 패스 | 콘텐츠와 상점 |
| 앱 아이콘·시작 이미지 | 2 | 청록색 복싱 글러브 엠블럼과 링 일러스트 | 웹 파비콘·시작 화면, Android 아이콘·스플래시 |
| **신규 이미지 합계** | **170** | **내장 ImageGen 원본 19장**에서 게임용 WebP 규격으로 내보냄 | 배포 HTML 및 Android 웹뷰 |
| 재사용 장비 | 140 | 7부위 × 20종. ID·이름·원본 등급·PNG SHA-256 대조 완료 | 드롭, 제작 결과, 가방, 상점, 레이드 |
| 기존 오디오·햅틱 | — | Web Audio 합성 효과음 사용. 과거 제작 폴더에는 WAV 70개와 햅틱 JSON 1개가 있으며 적용 여부는 오디오 별도 작업 항목 | ImageGen 제작 범위는 시각 이미지 |

능력치 숫자, 스킬 연결선, 범위·타이밍 경고, 보상 색상, 양식과 접근성 표기는 CSS와 Canvas로 표시한다. 전투 스프라이트는 4열 × 3행, 셀 96 × 96이다. 기본 복서는 ImageGen 12포즈를 각각 사용하며, 나머지 캐릭터는 캐릭터당 4포즈를 상황별로 재사용한다. 전투 효과는 16장의 효과 텍스처를 기존 전투 타이밍에 맞추어 크기와 투명도를 바꿔 재생한다.

## 파일과 생성을 다시 적용하는 방법

- 원본 ImageGen 시트 — `work/assets/art/source/`
- 게임에서 읽는 이미지 — `work/assets/art/runtime/`
- 이미지 키·경로·규격 — `work/assets/art/catalog.json`
- ImageGen 프롬프트 — `work/assets/art/PROMPTS.md`
- 기존 장비 — `work/assets/equipment/catalog.json` 및 `000.png`부터 `139.png`
- 아트 시트 내보내기 — `node work/tools/pack-art.mjs`. Android 아이콘과 스플래시를 함께 내보낼 때는 `--android`를 추가한다. Chromium 실행 파일을 지정해야 할 때는 `BOXER_BROWSER`를 사용한다.
- 웹·Android 웹뷰 내장 — `npm run android:sync`. 웹 빌드만 필요하면 `npm run build`.

## 스킬 아이콘 80종

| ID | 구분 | 스킬 | 게임 자산 키 |
|---:|---|---|---|
| 0 | 액티브 | 연속 잽 | `skill-jab` |
| 1 | 액티브 | 쇼크 훅 | `skill-shockHook` |
| 2 | 액티브 | 메테오 러시 | `skill-meteorRush` |
| 3 | 액티브 | 어퍼컷 | `skill-uppercut` |
| 4 | 액티브 | 크로스 카운터 | `skill-crossCounter` |
| 5 | 액티브 | 폭렬 파동 | `skill-blastWave` |
| 6 | 액티브 | 잔영 연타 | `skill-afterimage` |
| 7 | 액티브 | 철벽 진각 | `skill-ironStomp` |
| 8 | 패시브 | 광역 숙련 | `skill-sweepMastery` |
| 9 | 패시브 | 질주 본능 | `skill-dashInstinct` |
| 10 | 패시브 | 회복 호흡 | `skill-recoveryBreath` |
| 11 | 패시브 | 보스 사냥꾼 | `skill-bossHunter` |
| 12 | 패시브 | 유성 러시 | `skill-meteorTrail` |
| 13 | 패시브 | 강인한 가드 | `skill-toughGuard` |
| 14 | 패시브 | 골드 러시 | `skill-goldRush` |
| 15 | 패시브 | 강철 잽 | `skill-steelJab` |
| 16 | 패시브 | 연타 본능 | `skill-comboInstinct` |
| 17 | 패시브 | 강타 훅 | `skill-heavyHook` |
| 18 | 패시브 | 압박 리듬 | `skill-pressureRhythm` |
| 19 | 패시브 | 폭주 스텝 | `skill-rampageStep` |
| 20 | 액티브 | 더블 잽 | `skill-doubleJab` |
| 21 | 액티브 | 원투 스트레이트 | `skill-oneTwo` |
| 22 | 액티브 | 바디 블로 | `skill-bodyBlow` |
| 23 | 액티브 | 더블 훅 | `skill-doubleHook` |
| 24 | 액티브 | 슬립 스트레이트 | `skill-slipStraight` |
| 25 | 액티브 | 하이 가드 | `skill-highGuard` |
| 26 | 액티브 | 체크 훅 | `skill-checkHook` |
| 27 | 액티브 | 페인트 원투 | `skill-feintOneTwo` |
| 28 | 패시브 | 원투 리듬 | `skill-oneTwoRhythm` |
| 29 | 패시브 | 리드핸드 숙련 | `skill-leadHand` |
| 30 | 패시브 | 회전력 | `skill-torque` |
| 31 | 패시브 | 가드 브레이커 | `skill-guardBreaker` |
| 32 | 패시브 | 훅 궤적 | `skill-hookArc` |
| 33 | 패시브 | 헤드 무브먼트 | `skill-headMovement` |
| 34 | 패시브 | 가벼운 발 | `skill-lightFeet` |
| 35 | 패시브 | 턱 보호 | `skill-chinGuard` |
| 36 | 패시브 | 타이밍 포착 | `skill-timing` |
| 37 | 패시브 | 역습 준비 | `skill-counterReady` |
| 38 | 패시브 | 복식 호흡 | `skill-deepBreath` |
| 39 | 패시브 | 페이스 조절 | `skill-pacing` |
| 40 | 액티브 | 오버핸드 | `skill-overhand` |
| 41 | 액티브 | 쇼벨 훅 | `skill-shovelHook` |
| 42 | 액티브 | 스텝인 스트레이트 | `skill-stepIn` |
| 43 | 액티브 | 연속 대시 잽 | `skill-dashJab` |
| 44 | 액티브 | 위빙 훅 | `skill-weavingHook` |
| 45 | 액티브 | 백스텝 잽 | `skill-backstepJab` |
| 46 | 액티브 | 패리 가드 | `skill-parryGuard` |
| 47 | 액티브 | 러시 피니시 | `skill-rushFinish` |
| 48 | 패시브 | 원투 훅 | `skill-oneTwoHook` |
| 49 | 패시브 | 치고 빠지기 | `skill-hitAndRun` |
| 50 | 패시브 | 카운터 블로 | `skill-counterBlow` |
| 51 | 패시브 | 표식 폭파 | `skill-markBurst` |
| 52 | 패시브 | 빈틈 사냥 | `skill-openingHunt` |
| 53 | 패시브 | 템포 업 | `skill-tempoUp` |
| 54 | 패시브 | 연속 압박 | `skill-pressure` |
| 55 | 패시브 | 급소 집중 | `skill-vitalPoint` |
| 56 | 패시브 | 다수 압박 | `skill-crowdPress` |
| 57 | 패시브 | 스텝 가속 | `skill-stepBoost` |
| 58 | 패시브 | 반사신경 | `skill-reflex` |
| 59 | 패시브 | 마지막 라운드 | `skill-lastRound` |
| 60 | 액티브 | 코크스크루 스트레이트 | `skill-corkscrew` |
| 61 | 액티브 | 피벗 러시 | `skill-pivotRush` |
| 62 | 액티브 | 사이드스텝 훅 | `skill-sidestepHook` |
| 63 | 액티브 | 숄더 롤 | `skill-shoulderRoll` |
| 64 | 액티브 | 풀 카운터 | `skill-fullCounter` |
| 65 | 액티브 | 인터셉트 스트레이트 | `skill-intercept` |
| 66 | 액티브 | 인파이트 연계 | `skill-infight` |
| 67 | 액티브 | 챔피언 라운드 | `skill-championRound` |
| 68 | 패시브 | 카운터 피니시 | `skill-counterFinish` |
| 69 | 패시브 | 철벽 반격 | `skill-ironCounter` |
| 70 | 패시브 | 슬립 카운터 | `skill-slipCounter` |
| 71 | 패시브 | 콤비네이션 | `skill-combination` |
| 72 | 패시브 | 약점 노출 | `skill-weakSpot` |
| 73 | 패시브 | 충격 반사 | `skill-shockReturn` |
| 74 | 패시브 | 묵직한 피니시 | `skill-heavyFinish` |
| 75 | 패시브 | 정리 본능 | `skill-cleanup` |
| 76 | 패시브 | 거리 재기 | `skill-rangeFinder` |
| 77 | 패시브 | 숨 고르기 | `skill-catchBreath` |
| 78 | 패시브 | 재반격 | `skill-reCounter` |
| 79 | 패시브 | 다음 라운드 | `skill-nextRound` |
