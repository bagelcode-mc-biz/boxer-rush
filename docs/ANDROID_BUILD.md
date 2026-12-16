# Boxer Rush Android 빌드

2026-11-26 기준. Capacitor 8.6.3으로 Android 프로젝트(`android/`)를 만들었다. 게임은 단일 HTML(`outputs/boxer-rush.html`)을 `app/www/index.html`로 복사해 앱 안의 웹뷰에서 실행한다.

## 처음 한 번

1. Android Studio를 설치하고, SDK Manager에서 최신 Android SDK와 Build Tools를 받는다.
2. 프로젝트 폴더에서 `npm install`을 실행한다.

## 빌드할 때마다

```bash
npm run android:sync   # 게임 빌드 → app/www 복사 → android 프로젝트에 반영
npm run android:open   # Android Studio로 열기
```

Android Studio에서 기기나 에뮬레이터를 고르고 Run을 누르면 설치된다. 스토어용 파일은 Build > Generate Signed App Bundle로 만든다. 서명 키는 프로젝트 밖에 보관하고 Git에 넣지 않는다.

## 설정

| 항목 | 값 | 바꾸는 곳 |
|---|---|---|
| 앱 ID | com.boxerrush.game (임시) | capacitor.config.json의 appId. 스토어 등록 전에 확정해야 하고, 등록 후에는 바꿀 수 없다 |
| 앱 이름 | Boxer Rush | capacitor.config.json의 appName |
| 웹 폴더 | app/www (Git 제외) | capacitor.config.json의 webDir |

## 확인할 것

- 저사양 기기에서 웨이브당 72~100마리, 이펙트와 효과음을 켠 상태의 프레임
- 앱을 내렸다가 올릴 때 숨긴 탭 복귀처럼 오프라인 보상이 나오는지
- 뒤로 가기 버튼 동작. 지금은 웹뷰 기본 동작이라 앱이 닫힌다
- 첫 터치 뒤 효과음 재생
- 저장은 웹뷰의 localStorage에 남는다. 앱을 지우면 함께 지워지므로 서버 저장 전까지는 테스트용으로만 배포한다
