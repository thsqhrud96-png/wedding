/* =========================================================
   청첩장 설정 파일 — 내용 수정은 대부분 이 파일에서 하면 됩니다.
   ========================================================= */
window.WEDDING = {
  // 예식 일시 (24시간제)
  date: { year: 2027, month: 3, day: 28, hour: 13, minute: 20 },

  groom: { name: "한승규", first: "승규", en: "Seunggyu" },
  bride: { name: "손보경", first: "보경", en: "Bokyung" },

  groomParents: { father: "한병희", mother: "전용숙", relation: "장남" },
  brideParents: { father: "손도영", mother: "함계춘", relation: "차녀" },

  venue: {
    name: "더컨벤션 송파문정",
    hall: "12층 그랜드볼룸",
    address: "서울특별시 송파구 송파대로 155",
    addressNote: "NH송파농협",
    searchQuery: "더컨벤션 송파문정",
    // 지도 이미지(약도). 파일을 images/map.jpg 로 넣으면 자동 표시됩니다.
    mapImage: "images/map.png",
  },

  // 연락처 (빈 값이면 '준비 중'으로 표시)
  contacts: {
    groom: [
      { role: "신랑", name: "한승규", tel: "010-2374-2107" },
      { role: "신랑 아버지", name: "한병희", tel: "010-6304-2107" },
      { role: "신랑 어머니", name: "전용숙", tel: "010-6306-2107" },
    ],
    bride: [
      { role: "신부", name: "손보경", tel: "010-6653-5869" },
      { role: "신부 아버지", name: "손도영", tel: "010-6544-5869" },
      { role: "신부 어머니", name: "함계춘", tel: "010-8999-5869" },
    ],
  },

  // 계좌 (bank/number가 비어 있으면 '준비 중' 표시)
  accounts: {
    groom: [
      { role: "신랑", name: "한승규", bank: "국민", number: "605302-04-060223" },
      { role: "아버지", name: "한병희", bank: "농협", number: "172242-56-004051" },
      { role: "어머니", name: "전용숙", bank: "농협", number: "302-1350-5878-51" },
    ],
    bride: [
      { role: "신부", name: "손보경", bank: "신한", number: "816-12-002738" },
      { role: "아버지", name: "손도영", bank: "국민", number: "919302-01-133887" },
      { role: "어머니", name: "함계춘", bank: "신한", number: "110-140-613039" },
    ],
  },
  // 카카오페이 송금 링크 (각 계좌에 kakaopay: "https://qr.kakaopay.com/..." 추가하면 버튼 생김)
  showKakaoPay: false,

  // 갤러리 사진 수 (images/gallery/01.webp ~ 20.webp, 썸네일은 01_t.webp ...)
  galleryCount: 20,

  // 카카오 JavaScript 키 (developers.kakao.com 에서 발급, 비어 있으면 링크 복사로 대체)
  kakaoKey: "f58b426102ec95363ac0f6975e98b49a",

  // 배포 주소 (GitHub Pages 주소. 카카오 공유 이미지에 필요)
  siteUrl: "https://thsqhrud96-png.github.io/wedding/",

  // 방명록·참석여부 저장용 Google Apps Script 웹앱 주소 (README 참고)
  sheetApi: "https://script.google.com/macros/s/AKfycbywIF0ca5OlIRSZgqs_dp6IH3KijHq-OpGFmos7LeA1IYf0r4HHcIqN6I-caxGx_9kM/exec",
};
