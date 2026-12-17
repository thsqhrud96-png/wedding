# 한승규 ♥ 손보경 모바일 청첩장

내용(이름, 연락처, 계좌 등)은 거의 다 `js/config.js` 한 파일에서 고칩니다.

## 사진 바꾸기
- 메인: `images/main.webp`
- 카카오톡 공유 썸네일: `images/kakao.jpg`(정사각형), 링크 미리보기: `images/og.jpg`(1200×630)
- 갤러리: `images/gallery/01.webp` ~ `25.webp` (크게 보기용) + `01_t.webp` ~ `25_t.webp` (썸네일)
  → 수정본을 주시면 같은 이름으로 다시 만들어 넣으면 끝.
- 약도: `images/map.jpg` 로 넣으면 자동 표시

## GitHub Pages 배포
1. GitHub에 저장소(예: `wedding`)를 만들고 이 폴더 내용을 올립니다.
2. 저장소 Settings → Pages → Branch: `main` / `(root)` → Save
3. 1~2분 뒤 `https://아이디.github.io/wedding/` 로 열립니다.
4. `index.html`의 `og:image`, `og:url` 과 `js/config.js`의 `siteUrl` 에 있는 `USERNAME` 을 실제 아이디로 바꿉니다.

## 카카오톡 공유 버튼 연결
1. https://developers.kakao.com 접속 → 카카오 계정으로 로그인
2. 상단 [내 애플리케이션] → [애플리케이션 추가하기] → 앱 이름(예: 우리 청첩장), 회사명(개인 이름) 입력 후 저장
3. 만든 앱 → [앱 키]에서 **JavaScript 키** 복사 → `js/config.js`의 `kakaoKey: ""` 따옴표 안에 붙여넣기
4. [앱 설정 → 플랫폼 → Web 플랫폼 등록] → 사이트 도메인에 `https://아이디.github.io` 입력
5. (최신 콘솔은 [제품 설정 → 카카오 로그인]과 무관하게 공유가 동작합니다. 만약 "도메인 오류"가 나오면 4번 도메인을 다시 확인)
- 키를 넣기 전에는 버튼을 누르면 휴대폰 공유창 또는 주소 복사로 대신 동작합니다.
- 썸네일을 바꿨는데 카톡 미리보기가 그대로면: https://developers.kakao.com/tool/debugger/sharing 에서 주소 입력 → [캐시 초기화]

## 방명록·참석여부 연결 (구글 시트, 무료)
1. 구글 드라이브에서 새 스프레드시트 생성 (이름: 청첩장)
2. 메뉴 [확장 프로그램 → Apps Script] → 기본 코드를 지우고 `apps-script/Code.gs` 내용을 붙여넣기 → 저장
3. [배포 → 새 배포] → 유형: 웹 앱 / 실행: 나 / 액세스 권한: **모든 사용자** → 배포 → 권한 허용
4. 나온 웹 앱 URL(`https://script.google.com/macros/s/.../exec`)을 `js/config.js`의 `sheetApi`에 넣기
- 방명록 글을 숨기려면 시트 '방명록'의 '숨김' 칸에 아무 글자나 적으면 됩니다.
- 참석여부는 시트 '참석여부'에 쌓입니다.

## 배경음악
`audio/bgm.mp3` — 저작권 걱정 없는 자체 제작 오르골 곡. 다른 곡으로 바꾸려면 같은 이름으로 교체.
