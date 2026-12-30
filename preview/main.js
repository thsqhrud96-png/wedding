(function () {
  "use strict";
  var C = window.WEDDING;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var DAYS = ["일", "월", "화", "수", "목", "금", "토"];
  var D = C.date;
  var wedding = new Date(D.year, D.month - 1, D.day, D.hour, D.minute);

  /* ---------- 공통: 토스트 / 복사 ---------- */
  var toastTimer;
  function toast(msg) {
    var t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2000);
  }
  function copy(text, msg) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
      document.body.appendChild(ta);
      var range = document.createRange(); range.selectNodeContents(ta);
      var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
      ta.setSelectionRange(0, text.length);
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      toast(ok ? (msg || "복사되었습니다") : "복사에 실패했어요. 길게 눌러 복사해주세요");
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { toast(msg || "복사되었습니다"); }, fallback);
    } else fallback();
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-copy]");
    if (b) copy(b.getAttribute("data-copy"), b.getAttribute("data-msg"));
  });

  /* ---------- 스크롤 잠금 (iOS 대응) ---------- */
  var lockY = 0, lockCount = 0;
  function lock() {
    if (lockCount++) return;
    lockY = window.scrollY;
    document.body.style.cssText = "position:fixed;top:-" + lockY + "px;left:0;right:0";
  }
  function unlock() {
    if (--lockCount > 0) return;
    lockCount = 0; document.body.style.cssText = ""; window.scrollTo(0, lockY);
  }

  /* ---------- 날짜 텍스트 ---------- */
  function ampm(h, m) {
    var s = (h < 12 ? "오전 " : "오후 ") + ((h % 12) || 12) + "시";
    return m ? s + " " + m + "분" : s;
  }
  var dayName = DAYS[wedding.getDay()];
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var dateKo = D.year + "년 " + D.month + "월 " + D.day + "일 " + dayName + "요일 " + ampm(D.hour, D.minute);
  var MON = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  var DAYEN = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  $("#collageDate").textContent = DAYEN[wedding.getDay()] + ", " + D.day + " " + MON[D.month - 1] + ", " + D.year;
  $("#rsvpDate").textContent = D.month + " / " + D.day;
  $("#rsvpInfo").innerHTML = D.year + "년 " + D.month + "월 " + D.day + "일 " + dayName + "요일 " + ampm(D.hour, D.minute) + "<br>" + C.venue.name + " " + C.venue.hall;

  /* ---------- 혼주 ---------- */
  function parentLine(p, child) {
    return '<p><span class="pn">' + p.father + ' · ' + p.mother + '</span><span class="rel">의 ' + p.relation + '</span><b>' + child + '</b></p>';
  }
  $("#parents").innerHTML = parentLine(C.groomParents, C.groom.first) + parentLine(C.brideParents, C.bride.first);

  /* ---------- 달력 + D-day ---------- */
  (function () {
    $("#calHead").innerHTML = '<p class="big">' + MON[D.month - 1] + " " + D.day + ", " + D.year + '</p><p class="sub">' + dayName + "요일 " + ampm(D.hour, D.minute) + "</p>";
    var first = new Date(D.year, D.month - 1, 1).getDay();
    var last = new Date(D.year, D.month, 0).getDate();
    var h = "<table><thead><tr>";
    DAYS.forEach(function (d, i) { h += "<th" + (i === 0 ? ' class="sun"' : "") + ">" + d + "</th>"; });
    h += "</tr></thead><tbody><tr>";
    for (var i = 0; i < first; i++) h += "<td></td>";
    for (var d = 1; d <= last; d++) {
      var col = (first + d - 1) % 7;
      if (col === 0 && d !== 1) h += "</tr><tr>";
      var cls = [];
      if (col === 0) cls.push("sun");
      if (col === 6) cls.push("sat");
      if (d === D.day) cls.push("day-on");
      h += '<td class="' + cls.join(" ") + '"><span>' + d + "</span></td>";
    }
    h += "</tr></tbody></table>";
    $("#calendar").innerHTML = h;

    function tick() {
      var now = new Date(), diff = wedding - now;
      var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      var wd = new Date(D.year, D.month - 1, D.day);
      var days = Math.round((wd - today) / 86400000);
      var msg;
      if (days > 0) msg = C.groom.first + " <em>♥</em> " + C.bride.first + "의 결혼식이 <em>" + days + "일</em> 남았습니다.";
      else if (days === 0) msg = "오늘은 " + C.groom.first + " <em>♥</em> " + C.bride.first + "의 결혼식 날입니다.";
      else msg = C.groom.first + " <em>♥</em> " + C.bride.first + "의 결혼식이 <em>" + (-days) + "일</em> 지났습니다.";
      var s = Math.max(0, Math.floor(diff / 1000));
      var parts = [[Math.floor(s / 86400), "DAYS"], [Math.floor(s / 3600) % 24, "HOUR"], [Math.floor(s / 60) % 60, "MIN"], [s % 60, "SEC"]];
      $("#dday").innerHTML = '<div class="count">' + parts.map(function (p) { return "<div><small>" + p[1] + "</small><b>" + pad(p[0]) + "</b></div>"; }).join('<i>:</i>') + "</div><p>" + msg + "</p>";
    }
    tick(); setInterval(tick, 1000);
  })();

  /* ---------- 갤러리 + 라이트박스 ---------- */
  (function () {
    var n = C.galleryCount, car = $("#carousel"), h = "", idx = 0;
    for (var i = 1; i <= n; i++)
      h += '<button class="card" data-i="' + (i - 1) + '"><img src="../images/gallery/' + pad(i) + '_t.webp" loading="lazy" decoding="async" alt="사진 ' + i + '"></button>';
    car.innerHTML = h;
    var cards = $$(".card", car);
    function place() {
      cards.forEach(function (c, k) {
        var o = k - idx;
        if (o > n / 2) o -= n; if (o < -n / 2) o += n;
        var a = Math.abs(o);
        c.style.transform = "translateX(" + (o * 62) + "%) scale(" + (a ? 0.78 : 1) + ")";
        c.style.zIndex = 10 - a; c.style.opacity = a > 1 ? 0 : 1;
        c.classList.toggle("cur", a === 0);
        c.style.pointerEvents = a > 1 ? "none" : "";
      });
      $("#carCount").textContent = (idx + 1) + " / " + n;
    }
    function step(d) { idx = (idx + d + n) % n; place(); }
    $("#carPrev").addEventListener("click", function () { step(-1); });
    $("#carNext").addEventListener("click", function () { step(1); });
    var cx = 0, cdx = 0, cy = 0, moved = false;
    car.addEventListener("touchstart", function (e) { cx = e.touches[0].clientX; cy = e.touches[0].clientY; cdx = 0; moved = false; }, { passive: true });
    car.addEventListener("touchmove", function (e) { cdx = e.touches[0].clientX - cx; if (Math.abs(cdx) > 10 && Math.abs(cdx) > Math.abs(e.touches[0].clientY - cy)) moved = true; }, { passive: true });
    car.addEventListener("touchend", function () { if (moved && Math.abs(cdx) > 40) step(cdx < 0 ? 1 : -1); });
    place();
    var g = car;
    var lb = $("#lightbox"), track = $("#lbTrack"), cnt = $("#lbCount"), cur = 0, built = false;
    function load(i) {
      var s = track.children[i]; if (!s) return;
      var img = s.querySelector("img");
      if (!img.getAttribute("src")) img.src = img.dataset.src;
    }
    function go(i, anim) {
      cur = Math.max(0, Math.min(n - 1, i));
      track.style.transition = anim === false ? "none" : "";
      track.style.transform = "translate3d(" + (-cur * 100) + "%,0,0)";
      cnt.textContent = (cur + 1) + " / " + n;
      load(cur); load(cur + 1); load(cur - 1);
    }
    function open(i) {
      if (!built) {
        var s = "";
        for (var k = 1; k <= n; k++) s += '<div class="slide"><img data-src="../images/gallery/' + pad(k) + '.webp" alt="사진 ' + k + '"></div>';
        track.innerHTML = s; built = true;
      }
      lb.classList.add("open"); lb.setAttribute("aria-hidden", "false"); lock(); go(i, false);
    }
    function close() { lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); unlock(); idx = cur; place(); }
    g.addEventListener("click", function (e) {
      if (moved) { moved = false; return; }
      var b = e.target.closest(".card"); if (!b) return;
      var k = +b.dataset.i; if (k !== idx) { idx = k; place(); } else open(k);
    });
    $(".lb-close").addEventListener("click", close);
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close(); if (e.key === "ArrowRight") go(cur + 1); if (e.key === "ArrowLeft") go(cur - 1);
    });
    var sx = 0, sy = 0, dx = 0, drag = false, horiz = null;
    lb.addEventListener("touchstart", function (e) {
      if (e.touches.length > 1) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; dx = 0; drag = true; horiz = null;
      track.style.transition = "none";
    }, { passive: true });
    lb.addEventListener("touchmove", function (e) {
      if (!drag) return;
      dx = e.touches[0].clientX - sx;
      var dy = e.touches[0].clientY - sy;
      if (horiz === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) horiz = Math.abs(dx) > Math.abs(dy);
      if (horiz) {
        e.preventDefault();
        var edge = (cur === 0 && dx > 0) || (cur === n - 1 && dx < 0) ? 0.3 : 1;
        track.style.transform = "translate3d(calc(" + (-cur * 100) + "% + " + dx * edge + "px),0,0)";
      }
    }, { passive: false });
    lb.addEventListener("touchend", function () {
      if (!drag) return; drag = false;
      if (horiz && Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1)); else go(cur);
    });
    // 데스크톱: 좌우 클릭
    track.addEventListener("click", function (e) {
      if ("ontouchstart" in window) return;
      go(cur + (e.clientX > window.innerWidth / 2 ? 1 : -1));
    });
  })();

  /* ---------- 지도 / 길찾기 ---------- */
  (function () {
    var q = encodeURIComponent(C.venue.searchQuery);
    $("#navNaver").href = "https://map.naver.com/p/search/" + q;
    $("#navKakao").href = "https://map.kakao.com/link/search/" + q;
    $("#navTmap").addEventListener("click", function () {
      var isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      if (!isMobile) { toast("티맵은 휴대폰에서 이용할 수 있어요"); return; }
      location.href = "tmap://search?name=" + q;
      setTimeout(function () { if (!document.hidden) toast("티맵 앱이 설치되어 있어야 해요"); }, 1500);
    });
    var box = $("#mapBox"), img = new Image();
    img.alt = "약도"; img.onload = function () { box.innerHTML = ""; box.appendChild(img); };
    img.onerror = function () { box.innerHTML = "<p>약도 이미지 준비 중</p>"; };
    img.src = "../" + C.venue.mapImage;
  })();

  /* ---------- 계좌 ---------- */
  (function () {
    function group(el, title, list) {
      var h = '<button class="acc-head">' + title + '</button><div class="acc-body"><div>';
      list.forEach(function (a) {
        var ready = a.bank && a.number;
        h += '<div class="acc-item"><div><p class="who">' + a.role + " · " + a.name + "</p>";
        if (ready) {
          h += '<p class="num">' + a.bank + " " + a.number + '</p></div><div class="acc-btns">' +
            '<button data-copy="' + a.bank + " " + a.number + '" data-msg="계좌번호가 복사되었습니다">복사하기</button>' +
            (C.showKakaoPay && a.kakaopay ? '<a class="pay" href="' + a.kakaopay + '" target="_blank" rel="noopener">카카오페이</a>' : "") + "</div>";
        } else h += '<p class="pending">계좌 정보 준비 중</p></div>';
        h += "</div>";
      });
      el.innerHTML = h + "</div></div>";
      $(".acc-head", el).addEventListener("click", function () { el.classList.toggle("open"); });
    }
    group($("#accGroom"), "신랑측 계좌번호", C.accounts.groom);
    group($("#accBride"), "신부측 계좌번호", C.accounts.bride);
  })();

  /* ---------- 연락처 ---------- */
  (function () {
    var tel = '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>';
    var sms = '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H8l-4 4z"/></svg>';
    function grp(el, title, list) {
      var h = '<button class="acc-head">' + title + '</button><div class="acc-body"><div>';
      list.forEach(function (c) {
        var num = (c.tel || "").replace(/[^0-9]/g, "");
        h += '<div class="acc-item ct-row"><p><span class="r">' + c.role + "</span>" + c.name + "</p>" +
          (num ? '<div class="acts"><a href="tel:' + num + '" aria-label="' + c.name + ' 전화">' + tel + '</a><a href="sms:' + num + '" aria-label="' + c.name + ' 문자">' + sms + "</a></div>"
               : '<span class="pending">준비 중</span>') + "</div>";
      });
      el.innerHTML = h + "</div></div>";
      $(".acc-head", el).addEventListener("click", function () { el.classList.toggle("open"); });
    }
    grp($("#ctGroom"), "신랑측에 연락하기", C.contacts.groom);
    grp($("#ctBride"), "신부측에 연락하기", C.contacts.bride);
  })();

  /* ---------- 모달 ---------- */
  function openModal(id) { var m = document.getElementById(id); m.classList.add("open"); m.setAttribute("aria-hidden", "false"); lock(); }
  function closeModal(m) { if (!m.classList.contains("open")) return; m.classList.remove("open"); m.setAttribute("aria-hidden", "true"); unlock(); }
  $$("[data-open]").forEach(function (b) { b.addEventListener("click", function () { openModal(b.dataset.open); }); });
  $$(".modal").forEach(function (m) {
    m.addEventListener("click", function (e) { if (e.target === m || e.target.closest(".modal-close")) closeModal(m); });
  });

  /* ---------- 서버 (Google Apps Script) ---------- */
  function api(payload) {
    return fetch(C.sheetApi, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) })
      .then(function (r) { return r.json(); });
  }

  /* ---------- 참석 여부 ---------- */
  (function () {
    var f = $("#rsvpForm"), extra = $(".if-attend", f);
    f.addEventListener("change", function () { extra.classList.toggle("off", f.attend.value === "불참"); });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = { type: "rsvp", side: f.side.value, attend: f.attend.value, name: f.name.value.trim(),
        count: f.attend.value === "참석" ? f.count.value : "0", meal: f.attend.value === "참석" ? f.meal.value : "-" };
      if (!C.sheetApi) { toast("미리보기: 아직 저장 서버가 연결되지 않았어요"); closeModal($("#rsvpModal")); return; }
      var btn = $("button[type=submit]", f); btn.disabled = true; btn.textContent = "전달 중…";
      api(data).then(function () { toast("참석 의사가 전달되었습니다. 감사합니다!"); f.reset(); extra.classList.remove("off"); closeModal($("#rsvpModal")); })
        .catch(function () { toast("전송에 실패했어요. 잠시 후 다시 시도해주세요"); })
        .then(function () { btn.disabled = false; btn.textContent = "전달하기"; });
    });
  })();

  /* ---------- 방명록 ---------- */
  (function () {
    var list = $("#gbList"), f = $("#gbForm"), items = [], shown = 3, LS = "gb_preview";
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
    function render() {
      if (!items.length) { list.innerHTML = '<li class="empty">남겨진 방명록이 없습니다.<br>첫 번째 축하 메시지를 남겨주세요.</li>'; $("#gbAll").style.display = "none"; return; }
      list.innerHTML = items.slice(0, shown).map(function (it) {
        return '<li><p class="gb-msg">' + esc(it.message) + '</p><p class="gb-foot"><span class="gb-name">From. ' + esc(it.name) + '</span><span class="gb-date">' + esc(it.date || "") + "</span></p></li>";
      }).join("");
      var all = $("#gbAll");
      all.style.display = items.length > 3 ? "" : "none";
      all.firstChild.textContent = shown >= items.length ? "접기 " : "전체 보기 ";
    }
    $("#gbAll").addEventListener("click", function () { shown = shown >= items.length ? 3 : items.length; render(); });
    function today() { var d = new Date(); return d.getFullYear() + "." + pad(d.getMonth() + 1) + "." + pad(d.getDate()); }
    function load() {
      if (!C.sheetApi) { try { items = JSON.parse(localStorage.getItem(LS) || "[]"); } catch (e) { items = []; } render(); return; }
      fetch(C.sheetApi + "?action=guestbook").then(function (r) { return r.json(); })
        .then(function (d) { items = d.items || []; render(); })
        .catch(function () { list.innerHTML = '<li class="empty">방명록을 불러오지 못했어요</li>'; });
    }
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var it = { type: "guestbook", name: f.name.value.trim(), message: f.message.value.trim() };
      if (!it.name || !it.message) return;
      if (!C.sheetApi) {
        it.date = today(); items.unshift(it);
        try { localStorage.setItem(LS, JSON.stringify(items)); } catch (er) {}
        f.reset(); closeModal($("#gbModal")); render(); toast("미리보기: 이 기기에만 저장돼요"); return;
      }
      var btn = $("button", f); btn.disabled = true; btn.textContent = "등록 중…";
      api(it).then(function () { f.reset(); closeModal($("#gbModal")); toast("축하 메시지가 등록되었습니다"); load(); })
        .catch(function () { toast("등록에 실패했어요. 잠시 후 다시 시도해주세요"); })
        .then(function () { btn.disabled = false; btn.textContent = "남기기"; });
    });
    load();
  })();

  /* ---------- 공유 ---------- */
  var pageUrl = location.href.split("#")[0];
  window.initKakao = function () {
    if (window.Kakao && C.kakaoKey && !Kakao.isInitialized()) Kakao.init(C.kakaoKey);
  };
  $("#shareKakao").addEventListener("click", function () {
    if (window.Kakao && Kakao.isInitialized()) {
      var base = C.siteUrl.replace(/\/?$/, "/");
      Kakao.Share.sendDefault({
        objectType: "feed",
        content: {
          title: C.groom.name + " ♥ " + C.bride.name + " 결혼합니다",
          description: dateKo + "\n" + C.venue.name,
          imageUrl: base + "images/kakao-cover.jpg", imageWidth: 800, imageHeight: 800,
          link: { mobileWebUrl: base, webUrl: base },
        },
        buttons: [{ title: "청첩장 보기", link: { mobileWebUrl: base, webUrl: base } }],
      });
    } else if (navigator.share) {
      navigator.share({ title: document.title, url: pageUrl }).catch(function () {});
    } else copy(pageUrl, "주소가 복사되었어요. 카카오톡에 붙여넣어 주세요");
  });
  $("#shareLink").addEventListener("click", function () { copy(pageUrl, "청첩장 주소가 복사되었습니다"); });

  /* ---------- 배경음악 ---------- */
  (function () {
    var a = $("#bgm"), b = $("#bgmBtn");
    a.volume = 0.5;
    b.addEventListener("click", function () {
      if (a.paused) { a.play().then(function () { b.classList.add("on"); b.setAttribute("aria-label", "배경음악 끄기"); }).catch(function () { toast("음악을 재생할 수 없어요"); }); }
      else { a.pause(); b.classList.remove("on"); b.setAttribute("aria-label", "배경음악 켜기"); }
    });
    // 다른 앱으로 전환되면 멈춤
    document.addEventListener("visibilitychange", function () { if (document.hidden && !a.paused) { a.pause(); b.classList.remove("on"); } });
  })();

  /* ---------- 오프닝 영상 ---------- */
  (function () {
    var scenes = $$("#hero .scene"), k = 0, timer, visible = true;
    function vids(sc) { return $$("video", sc); }
    function play(sc) { vids(sc).forEach(function (v) { v.muted = true; try { v.currentTime = 0; } catch (e) {} var p = v.play(); if (p && p.catch) p.catch(function () {}); }); }
    function show(i) {
      scenes.forEach(function (sc, j) { sc.classList.toggle("on", j === i); if (j !== i) vids(sc).forEach(function (v) { setTimeout(function () { v.pause(); }, 900); }); });
      play(scenes[i]);
      // 다음 장면 영상 미리 불러오기
      vids(scenes[(i + 1) % scenes.length]).forEach(function (v) { if (v.preload !== "auto") { v.preload = "auto"; v.load(); } });
      clearTimeout(timer);
      timer = setTimeout(function () { if (visible) { k = (k + 1) % scenes.length; show(k); } }, +scenes[i].dataset.dur || 6000);
    }
    show(0);
    // 아이폰 저전력 모드 등 자동재생이 막혔을 때: 첫 터치에 재생
    var kick = function () { play(scenes[k]); document.removeEventListener("touchstart", kick); };
    document.addEventListener("touchstart", kick, { passive: true });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (visible) show(k); else { clearTimeout(timer); vids(scenes[k]).forEach(function (v) { v.pause(); }); }
    }).observe($("#hero"));

    // 눈 내리는 효과
    var cv = $("#snow"), ctx = cv.getContext("2d"), flakes = [], W, H, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); window.addEventListener("resize", size);
    for (var i = 0; i < 70; i++) flakes.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.8 + 0.6, s: Math.random() * 0.5 + 0.25, w: Math.random() * Math.PI * 2, o: Math.random() * 0.5 + 0.45 });
    function frame() {
      if (visible) {
        ctx.clearRect(0, 0, W, H);
        flakes.forEach(function (f) {
          f.y += f.s; f.w += 0.015; f.x += Math.sin(f.w) * 0.3;
          if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fillStyle = "rgba(255,255,255," + f.o + ")"; ctx.fill();
        });
      }
      requestAnimationFrame(frame);
    }
    if (!window.matchMedia || !matchMedia("(prefers-reduced-motion: reduce)").matches) frame();
  })();

  /* ---------- 나타나기 효과 ---------- */
  (function () {
    var els = $$(".fade");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    els.forEach(function (e) { io.observe(e); });
  })();
})();
