# 세븐나이츠 키우기 1.33.00 XAPK 분석과 BLU 적용안

2026년 12월 14일 분석. 첨부된 Android 패키지 `com.netmarble.skiagb`, 버전 `1.33.00`, 빌드 `1330003`이 기준이다. Android 배포 이력과 넷마블 공지를 대조한 결과 2026년 11월 12일 선란 업데이트에 해당한다. [APKPure 배포 이력](https://apkpure.net/seven-knights-idle-adventure/com.netmarble.skiagb/versions), [넷마블 11월 12일 업데이트](https://forum.netmarble.com/SevenKnightsidle/view/117/162301)

## 결론

세븐나이츠 키우기는 **방치로 재화를 쌓고, 접속해서 육성·편성을 바꾼 뒤, 보스와 콘텐츠에서 이전보다 강해졌는지 확인하는 게임**이다. 스테이지는 다음 목표를 제시하고, 던전은 막힌 성장축의 재료를 공급하며, 소환·교환소·패스는 해당 성장에 여러 진입점을 제공한다. BLU에 우선 적용할 것은 **보스 실패 → 스킬 편성 수정 → 같은 보스 재도전**, **제련석 출처 → 누적 제작 → 등급 해금** 두 동선이다. [공식 게임 소개](https://skidle.netmarble.com/ko/game), [넷마블 11월 12일 업데이트](https://forum.netmarble.com/SevenKnightsidle/view/117/162301)

## 1. XAPK 해체 결과

| 분리 파일 | 앱에서 맡는 범위 | 확인 근거 |
|---|---|---|
| `com.netmarble.skiagb.apk` · 85.3 MiB | 기본 Android 앱과 Unity 데이터, 주소 카탈로그, IL2CPP 메타데이터 | AndroidManifest, `assets/aa/catalog.json`, `AddressablesLink/link.xml`, `global-metadata.dat` |
| `AssetBundles.apk` · 905.1 MiB | 설치 시 함께 내려오는 리소스 팩 | AndroidManifest의 `install-time`, 내부 번들 2,180개, 카탈로그의 내부 리소스 ID 18,447개 |
| `config.arm64_v8a.apk` · 176.0 MiB | ARM64용 Unity와 게임 네이티브 코드 | `lib/arm64-v8a/libil2cpp.so` |

기본 APK와 리소스 팩의 Addressables 카탈로그는 바이트 단위로 일치했다. 대표 던전·보스 러시·한영 텍스트 번들의 UnityFS 블록을 풀었고 Unity `2022.3.67f2` 및 실제 직렬화 오브젝트를 확인했다. IL2CPP 메타데이터 버전은 31이다. `Assembly-CSharp`의 보존 목록에는 게임 타입 1,767개와 그중 이름이 `Table`로 시작하는 타입 414개가 있다. 타입 수는 플레이 가능한 콘텐츠 수의 집계 기준과 다르다.

| 분석 축 | 패키지에서 찾은 구체적 단서 | 확인 가능한 범위 |
|---|---|---|
| 필드·복귀 | `gamescene`, `GameWidget`, `StageGaugeHud`, `IdleRewards`, `SleepModePopup`, `TableContentUnLock` | 필드, 스테이지 진행, 복귀 보상 및 절전의 별도 표시 구조 |
| 콘텐츠 | `arenascene`, `guildraidscene`, `towerscene`, `bossrushscene`, `specialdungeonscene`, `DungeonFirstRewardPopup`, `DungeonSweepAllPopup` | 모드별 화면, 첫 보상, 소탕 기능의 존재. 보스 러시 번들에서 진입·라운드 결과·종료 오브젝트 확인 |
| 성장·편성 | `FormationRecommendPopup`, `HeroAwakenEgostoneGaugePanel`, `TableHeroPotentialPower`, `TableMonsterEssence`, `TableEquipmentChestUpgradeRound` | 추천 편성, 각성, 잠재력, 지역 연구, 장비 상자 승급에 각각 정의가 있음 |
| 스킬 카드 | `KnightSkillCardBattleHandler`, `KnightSkillCardDeckCostLimit`, `KnightSkillCardDrawCooltime`, `TableKnightSkillCardSynergy`, `KnightSkillCardMergeProbabilityPopup` | 편성 비용, 전투 드로우·시너지, 합성 확률 화면에 해당하는 별도 정의 |
| BM | `SummonLevelPopup`, `SummonWishList`, `SummonProbabilityPopup`, `TableGachaBonus`, `TableMonthlyPass`, `MonthlyItem_AD`, `MonthlyItem_Gold`, `TablePopUpPackage` | 소환 레벨·희망 선택·확률·보너스, 월정액, 상품 표시 구조. Google Play 결제 및 Unity Ads 미디에이션 구성과 함께 존재 |

한국어 UI·상점·스킬 TextAsset(`Text_TableUIText`, `Text_TableShop`, `Text_TableSkill`)의 이름과 바이트 구간을 식별했다. 표본 페이로드는 일반 텍스트로 읽히지 않아 세부 값까지 복원하지 않았다. 이 분석은 실행·로그인 없이 진행한 정적 분석과 공개 자료 교차검증이다. **실제 계정별 SKU·프로모션 노출, Android 당시 현금 가격, 배너 전체 확률표, 서버 판정과 전투 프레임**은 미확인이다. 같은 11월 12일에 리소스를 재다운로드해야 하는 별도 패치가 있었으므로 APK 버전과 서비스에 적용된 마지막 리소스 시점을 구별해야 한다. [넷마블 11월 12일 리소스 패치](https://forum.netmarble.com/SevenKnightsidle/view/115/162334)

## 2. 코어 플레이와 플레이어 목표

**자동 사냥·오프라인 보상 → 육성·편성 변경 → 필드 보스 돌파 → 다음 스테이지와 가이드 → 더 많은 수급·성장 기회**

| 플레이어가 하려는 일 | 시스템이 제공하는 피드백 |
|---|---|
| 복귀했을 때 강해지고 싶다 | 접속하지 않은 시간에도 골드와 영웅 경험치를 확보한다. 한 번의 방문에서 재화를 성장에 쓰고 바로 전투로 돌아갈 수 있다. |
| 막힌 스테이지를 넘고 싶다 | 최대 10인 기본 편성에서 영웅 역할과 버프를 바꾼 뒤 보스를 재도전한다. 1.33.00에서 개편된 자동 편성은 콘텐츠, 성장 상태, 주요 버프 조합, 생존 등을 고려한다. |
| 다음 목표를 알고 싶다 | 스테이지와 가이드가 다음 콘텐츠를 해금한다. 해당 업데이트는 67,201~68,000 스테이지와 신규 영지·정수 연구까지 추가했다. 숫자는 당시의 후기 콘텐츠 규모다. |

**잘된 부분**은 자동으로 반복되는 전투를 덱 변경과 보스 도전의 시험대로 쓰는 구조다. 시간 투자는 기본 성장을, 편성 선택은 막힌 구간을 돌파하는 체감을 만든다. BLU에서는 복서가 몬스터 무리를 쫓는 화면과 20웨이브 구조 위에서 **사냥용 광역·이동 조합**, **보스용 회피·가드·피니시 조합**으로 같은 판단을 만들 수 있다. [Google Play 공식 소개](https://play.google.com/store/apps/details?hl=ko&id=com.netmarble.skiagb), [넷마블 11월 12일 업데이트](https://forum.netmarble.com/SevenKnightsidle/view/117/162301)

## 3. 콘텐츠와 성장 시스템

| 레퍼런스의 역할 | 확인된 사례 | BLU에서의 역할 |
|---|---|---|
| 상시 진척 | 필드와 보스, 가이드, 신규 영지 | 웨이브 중 사냥 효율 관찰, 20웨이브 이후 보스, 챕터마다 환경 전환 |
| 부족한 재화 보충 | 금화·영웅 경험치·기사단 증표·유물 조각·펫 경험치 던전, 토벌 의뢰 | 재료 던전 보상에서 제련석의 용도와 대장간 진입을 곧바로 표시 |
| 편성 검증 | 무한의 탑, 결투장, 길드 보스, 악몽 계열 | 보스 공략과 30초 허수아비를 먼저 연결. 별도 모드는 편성 선택을 검증하는 역할이 분명할 때 확장 |
| 기간 목표 | 테라 왕국 무도회 던전은 50단계, 첫 클리어·반복 보상, 하루 3회 입장, 교환소를 결합 | 짧은 도전과 확정 교환을 짝지어 참여 1회의 가치가 드러나는 이벤트 설계 |

[공식 게임 소개](https://skidle.netmarble.com/ko/game), [재화 던전 공식 목록 사례](https://forum.netmarble.com/SevenKnightsidle/view/117/144259), [11월 12일 이벤트](https://forum.netmarble.com/SevenKnightsidle/view/120/162317)

영웅별 육성에는 경험치·동일 영웅 카드로 진행하는 승급·장비·잠재력이 있다. 선란은 레전드 영웅을 획득한 뒤 에고스톤 각성을 통해 레전드+로 이어지는 사례다. 계정 단위에서는 영향력·특성·유물·도감·정수 연구가 장기 성장에 쓰인다. 편성을 바꿔도 계정에 쌓이는 성장과, 콘텐츠에 맞춰 바꾸는 전투 덱 사이에 투자 목적의 차이가 생긴다. [공식 성장 시스템 소개](https://skidle.netmarble.com/ko/game), [11월 12일 선란 각성·성장 공지](https://forum.netmarble.com/SevenKnightsidle/view/117/162301), [소환과 승급 플레이 관찰](https://strategy.novasmc.com/seven-knights-idle/2026-07-11/stage/e/game/)

### 기사단 스킬 카드와 BLU 시너지

기사단 스킬 카드는 영웅 편성 위에 더해지는 별도 덱이다. 게임 가이드에서 10장 덱 중 일부가 자동으로 드로우되고, 속성 조합에 따라 일시 버프가 커지는 전투 흐름을 확인했다. APK에도 덱 코스트·드로우 쿨타임·시너지 테이블이 따로 있다. 11월 26일 공식 공지는 코스트 상한을 기존 50에서 60으로 바꿨다고 명시한다. 드로우 간격과 개별 배율은 빌드 내부 값으로 검증되지 않아 여기서는 설계 근거에 포함하지 않았다. [기사단 스킬 카드 플레이 가이드](https://we-are-gacha.com/seven-knights-idle-adventure/skill-card), [넷마블 11월 26일 카드 개편](https://forum.netmarble.com/SevenKnightsidle/view/117/162373)

BLU의 6칸 상하좌우 연결은 슬롯 위치만 보고 지정한 효과를 재현할 수 있다. 편성 화면에서는 **어떤 스킬에 어떤 효과가 있는지**, 전투 화면에서는 **언제 적용됐는지** 이어서 확인하는 흐름을 유지한다. 첫 가이드에서는 메테오 러시와 질주 본능으로 피해 증가를 확인시키고, 보스 안내에서는 패턴 때문에 필요한 스킬 교체를 보여준다. [BLU 편성·시너지 구현](../work/rpg.js#L1059), [BLU 보스와 온보딩](COMBAT_AND_ONBOARDING.md)

### 장비 던전과 대장장이 이벤트

- **상시 장비 수급**은 장비 던전의 `전투의 증표` → 장비 상자 봉인 해제 → 고유 장비 획득의 구조다. 일괄 개봉에서 무료 상자 승급 기회 3회를 쓸 수 있으며 루비 승급은 개별 흐름에 남아 있다. 고유 장비 확률은 개봉 화면에서 확인한다. [넷마블 11월 12일 업데이트](https://forum.netmarble.com/SevenKnightsidle/view/117/162301)
- **대장장이의 도전**은 기간 한정 이벤트다. 스테이지 사냥 등에서 얻은 이벤트 강화석으로 무기를 강화하고, 성공·유지·파괴 결과를 거쳐 판매한 뒤 장인의 증표를 교환한다. [넷마블 11월 12일 이벤트](https://forum.netmarble.com/SevenKnightsidle/view/120/162317)

BLU의 상시 대장간에는 첫 수급과 누적 해금의 연결을 적용한다. 현재 1회 제작에 제련석 5개, 첫 두 재료 던전 클리어에 각각 10개, 챕터 보스 클리어에 20개가 지급된다. 제련석 20개로 4회 제작하면 레어가 열리고 **5번째 제작부터 레어 2%**가 적용된다. 첫 20개는 해금까지 필요한 양이며, 첫 레어 추첨까지는 제련석이 5개 더 필요하다. UI에는 **현재 확률**, **다음 등급까지 남은 제작 횟수**, **지금 갈 수 있는 수급처**를 함께 표시하는 것이 적합하다. [BLU 제련석·등급 테이블과 제작 순서](../work/topview.js#L47)

## 4. BM과 운영 구조

| 레퍼런스의 상품·접점 | 확인된 구조 | BLU의 검증 항목 |
|---|---|---|
| 소환·누적 보장 | 소환 확률 버튼, 소환 레벨, 픽업, 누적 보상, 선택·확정 획득 루트. 11월 19일 영원의 고리 선택 픽업 공지는 소환 레벨 6 표기와 1,000회 미획득 시 선택 영웅 카드 1장 보장을 명시한다. 해당 배너에 한정된 사례다. | 제작 레벨 해금과 실제 획득 확률을 분리해 표시. 중복 장비가 다음 선택이나 성장에 기여하는지 평가. [영원의 고리 픽업](https://forum.netmarble.com/SevenKnightsidle/view/120/162349) |
| 루비·다이아·교환 재화 | 공식 상품 공지에서 다이아 한정 패키지, 별도 루비 상점, 영웅의 기운 교환소를 확인했다. 기간·도달 스테이지·구매 한도가 오퍼를 구분한다. | 출시 전에는 루비 사용처를 늘리기 전에 무료 제련석·장비 루프의 체감과 상점 역할을 검증. [11월 12일 신상품](https://forum.netmarble.com/SevenKnightsidle/view/120/162318) |
| 패스·반복 편의 | 미션 패스는 무료 트랙과 다이아 추가 보상 사례가 있다. 쥬리 챌린저 패스에는 층별 완료 보상을 받은 후 루비로 추가 보상을 여는 사례가 있다. 상품마다 개방 조건과 소모 재화가 다르다. | 챕터 목표·보상을 이해하는지 검증한 다음 하나의 패스 가설로 검토. [10월 1일 미션 패스](https://forum.netmarble.com/SevenKnightsidle/view/120/162124), [11월 12일 이벤트](https://forum.netmarble.com/SevenKnightsidle/view/120/162317) |
| 광고·월정액·외형 | 공식 스토어에 광고·인앱 구매와 광고 제거 월정액이 확인된다. 펫·코스튬은 수집과 표현을 확장하며, 일부 외형은 기간 한정 소환으로 운영됐다. 12월 7일 노트에서는 반복 광고의 흐름 방해를 이유로 광고 제거·월정액 개편을 예고했다. | 기본 복귀 보상을 받은 뒤 선택하는 보상형 광고 한 곳과 외형·편의형 상품을 우선 검증. [Google Play](https://play.google.com/store/apps/details?hl=ko&id=com.netmarble.skiagb), [한국 App Store](https://apps.apple.com/kr/app/id1658717149?platform=ipad), [11월 개발자 노트](https://forum.netmarble.com/SevenKnightsidle/view/116/162294), [12월 광고 개편 예고](https://forum.netmarble.com/SevenKnightsidle/view/116/162431) |

**[주요] 반복 과업의 누적.** 1.33.00에 추가된 AI 모드는 접속 중에 보상 수령, 입장권 소진, 성장, 길드 작업 등을 단계별로 위임한다. 수동 조작 중에는 대기하고, 반복 실패의 사유를 확인할 수 있다. 결제·광고 시청 등은 위임 범위 밖에 있다. 방치 수급과 별개로 숙제가 많아지면 운영 편의 기능이 필요해진다는 사례다. BLU 초반에는 보상 수령과 다음 강화 진입을 짧게 만드는 쪽의 비용이 낮다. [넷마블 11월 12일 업데이트](https://forum.netmarble.com/SevenKnightsidle/view/117/162301)

**[주요] 편의 상품의 전투 보상 영향.** BLU의 30일 레이드 혜택은 루비를 쓰는 로컬 테스트 상품이며, 무료 입장과 유료 재화 추가 입장 한도를 늘린다. 추가 입장이 장비 공급량을 얼마나 바꾸는지 먼저 검증한다. 방치 보상의 골드·금속 2배 광고는 외부 SDK가 연결된 경우에만 나타나는 현재 테스트 접점이다. [BLU 레이드 혜택](../work/rpg.js#L1806), [BLU 출시 연동 상태](LAUNCH_INTEGRATION.md)

**[보통] 장비 획득처의 역할 중복.** BLU는 던전·보스가 재료를 보상하는 대장간 외에 골드·소환권을 쓰는 장비 소환과 레이드 장비 드랍을 갖고 있다. 초반 테스트에서는 대장간을 장비 성장의 안내 경로로 두고, 나머지 획득처가 첫 제작을 지나치게 늦추거나 건너뛰게 하는지 확인한다. [BLU 대장간](../work/topview.js#L47), [BLU 장비 소환](../work/topview.js#L1590)

## 5. BLU 작업 우선순위

| 우선순위 | 적용 내용 | 성공 여부를 볼 지표 |
|---|---|---|
| P0 · 보스 재도전 | 진단 화면에 실패 원인을 한 가지 보여주고, 해당 스킬 편성으로 이동시키며, 편성 확정 후 같은 보스의 재도전 행동을 제공한다. 예를 들어 골든 챔피언의 돌진 피격에서 가드·회피 조합으로 연결한다. | 첫 시너지 실제 발동까지 걸린 시간, 보스 실패 후 편성 변경률, 변경 후 같은 보스의 재도전·클리어율 |
| P0 · 대장간 첫 등급 | 첫 제작과 첫 레어 등급 해금의 차이를 알려주고, 부족한 제련석 계산과 던전·챕터 보스 수급 위치를 한 화면에서 보여준다. | 첫 던전 또는 보스 보상 후 첫 제작 소비율, 레어 해금 후 5번째 제작 도달률 |
| P1 · 복귀 후 첫 행동 | 복귀 보상에서 수령과 사냥 복귀의 흐름을 유지한다. 평소 편성 화면의 시너지·강화 가능 안내와 대장간의 제작 가능 정보가 각각 다음 행동을 맡는다. | 다음 접속에서 보상 수령 후 첫 성장 행동 비율, 복귀 후 사냥 재진입률 |
| P2 · 기간 콘텐츠와 BM | 핵심 루프 지표가 확보되면 짧은 이벤트 하나에 확정 교환 목표를 붙인다. 이후 외형·편의와 레이드 추가 접근의 효과를 각각 평가한다. | 이벤트 첫 참여·목표 도달률, 무료 경로와 추가 접근 경로의 성장 격차 |

현재 로그 중 `tutorial_step`, `boss_fail`, `chapter_clear`, `forge_craft`, `offline_reward`, `content_start`, `content_finish`를 재활용할 수 있다. 이번 우선순위는 BLU 테스트 설계안이며, 아직 실사용 지표로 확인된 결과는 없다. [BLU 로그 정의](LAUNCH_INTEGRATION.md)

## 재현용 파일 식별

- 원본 XAPK 1,223,016,511바이트
- 원본 SHA-256 `7bb9bdac1cb0c122cb9a0198318e5d18a526ae310dba828a24163f6e2c9aead8`
- APK 3개와 외부 매니페스트 분리 → AndroidManifest 대조 → 두 Addressables 카탈로그 비교 → UnityFS 대표 번들 전개 → IL2CPP 문자열·보존 타입 목록 교차 확인
