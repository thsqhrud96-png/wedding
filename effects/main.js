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
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var dayName = DAYS[wedding.getDay()];
  var dateKo = D.year + "년 " + D.month + "월 " + D.day + "일 " + dayName + "요일 " + ampm(D.hour, D.minute);
  var MON = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  var DAYEN = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  var h12 = (D.hour % 12) || 12, ap = D.hour < 12 ? "AM" : "PM";
  $("#coverDate").textContent = D.year + "." + pad(D.month) + "." + pad(D.day);
  $("#coverTime").textContent = DAYEN[wedding.getDay()].slice(0, 3).toUpperCase() + " " + h12 + ":" + pad(D.minute) + ap;
  $("#celebDate").textContent = D.year + "." + pad(D.month) + "." + pad(D.day) + " " + ap + " " + h12 + ":" + pad(D.minute);
  $("#monthName").textContent = MON[D.month - 1] + ".";
  $("#calHead").textContent = DAYEN[wedding.getDay()] + ", " + MON[D.month - 1] + " " + D.day + ", " + D.year;

  /* ---------- 테마 (Brightly / Midnight) ---------- */
  (function () {
    var root = document.documentElement, btns = $$("[data-theme-set]");
    function set(t) {
      if (t === "dark") root.setAttribute("data-theme", "dark"); else root.removeAttribute("data-theme");
      btns.forEach(function (b) { b.classList.toggle("on", b.dataset.themeSet === t); });
      try { localStorage.setItem("theme3", t); } catch (e) {}
      var mc = document.querySelector("meta[name=theme-color]"); if (mc) mc.content = t === "dark" ? "#121212" : "#ffffff";
    }
    btns.forEach(function (b) { b.addEventListener("click", function () { set(b.dataset.themeSet); }); });
    set(root.getAttribute("data-theme") === "dark" ? "dark" : "light");
  })();

  /* ---------- 혼주 ---------- */
  function parentLine(p, child) {
    return '<p><span>' + p.father + ' · ' + p.mother + '의 ' + p.relation + '</span><b>' + child + '</b></p>';
  }
  $("#parents").innerHTML = parentLine(C.groomParents, C.groom.first) + parentLine(C.brideParents, C.bride.first);

  /* ---------- 달력 + D-day ---------- */
  (function () {
    var last = new Date(D.year, D.month, 0).getDate(), h = "";
    for (var d = 1; d <= last; d++) h += "<span" + (d === D.day ? ' class="on"' : "") + ">" + d + "</span>";
    $("#calendar").innerHTML = h;
    function tick() {
      var now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      var days = Math.round((new Date(D.year, D.month - 1, D.day) - today) / 86400000);
      $("#dday").textContent = days > 0 ? "D-" + days + "일 ♡" : days === 0 ? "D-Day ♡" : "D+" + (-days) + "일 ♡";
    }
    tick(); setInterval(tick, 60000);
  })();

  /* ---------- 갤러리 + 라이트박스 ---------- */
  (function () {
    var n = C.galleryCount, g = $("#gStrip"), h = "";
    for (var i = 1; i <= n; i++)
      h += '<button data-i="' + (i - 1) + '"><img src="../images/gallery/' + pad(i) + '_t.webp" loading="lazy" decoding="async" alt="사진 ' + i + '"></button>';
    g.innerHTML = h;
    var gc = $("#gCount"), raf;
    g.addEventListener("scroll", function () {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        var w = g.firstChild.offsetWidth + 8;
        gc.textContent = (Math.min(n - 1, Math.round(g.scrollLeft / w)) + 1) + " / " + n;
      });
    }, { passive: true });
    g.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) open(+b.dataset.i); });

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
    function close() { lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); unlock(); g.children[cur] && g.scrollTo({ left: g.children[cur].offsetLeft - (g.clientWidth - g.children[cur].offsetWidth) / 2 }); }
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

  /* ---------- 계좌 (탭) ---------- */
  (function () {
    var box = $("#accRows"), tabs = $$(".tabs button");
    var cp = '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>';
    function show(side) {
      box.innerHTML = C.accounts[side].map(function (a) {
        var ready = a.bank && a.number;
        return '<div class="acc-row"><p class="who">' + a.role + "<span>|</span><b>" + a.name + "</b></p>" +
          (ready ? '<p class="num"><small>' + a.bank + "</small>" + a.number + '</p><button class="copy" data-copy="' + a.bank + " " + a.number + '" data-msg="계좌번호가 복사되었습니다">COPY ' + cp + "</button>"
                 : '<p class="num pending">계좌 정보 준비 중</p>') + "</div>";
      }).join("");
      tabs.forEach(function (t) { t.classList.toggle("on", t.dataset.tab === side); });
    }
    tabs.forEach(function (t) { t.addEventListener("click", function () { show(t.dataset.tab); }); });
    show("groom");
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
    var hero = $("#hero"), scenes = $$("#hero .scene"), k = 0, timer, subTimers = [], visible = true;
    function vids(el) { return $$("video", el); }
    function play(v) { v.muted = true; try { v.currentTime = 0; } catch (e) {} var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    function clearSubs() { subTimers.forEach(clearTimeout); subTimers = []; }
    function show(i) {
      clearTimeout(timer); clearSubs();
      scenes.forEach(function (sc, j) {
        sc.classList.toggle("on", j === i);
        if (j !== i) setTimeout(function () { if (!sc.classList.contains("on")) { vids(sc).forEach(function (v) { v.pause(); }); $$(".third", sc).forEach(function (t) { t.classList.remove("show"); }); } }, 1300);
      });
      var sc = scenes[i], thirds = $$(".third", sc);
      if (thirds.length) {
        // 삼분할: 위에서부터 한 칸씩 나타나기
        thirds.forEach(function (t) { t.classList.remove("show"); });
        thirds.forEach(function (t, n) {
          subTimers.push(setTimeout(function () { t.classList.add("show"); play($("video", t)); }, 300 + n * 2000));
        });
      } else vids(sc).forEach(play);
      // 다음 장면 영상 미리 불러오기
      vids(scenes[(i + 1) % scenes.length]).forEach(function (v) { if (v.preload !== "auto") { v.preload = "auto"; v.load(); } });
      timer = setTimeout(function () { if (visible) { k = (k + 1) % scenes.length; show(k); } }, +sc.dataset.dur || 6000);
    }
    show(0);
    // 저전력 모드 등으로 자동재생이 막혔을 때: 첫 터치에 재생
    var kick = function () { vids(scenes[k]).forEach(function (v) { if (v.paused && (!v.closest(".third") || v.closest(".third.show"))) play(v); }); document.removeEventListener("touchstart", kick); };
    document.addEventListener("touchstart", kick, { passive: true });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) {
      var was = visible; visible = en[0].isIntersecting;
      if (visible && !was) show(k);
      else if (!visible) { clearTimeout(timer); clearSubs(); vids(hero).forEach(function (v) { v.pause(); }); }
    }).observe(hero);

    // 효과 고르기 미리보기: ?fx=petal | seed | light | none
    var FX = (location.search.match(/fx=(\w+)/) || [])[1] || "petal";
    var cv = $("#snow"), ctx = cv.getContext("2d"), ps = [], W, H, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); window.addEventListener("resize", size);
    var R = Math.random;

    // 1) 흰 꽃잎
    function mkPetal(top) {
      return { x: R() * (W + 60) - 30, y: top ? -20 - R() * 40 : R() * H, s: R() * 7 + 6, vy: R() * 0.55 + 0.45, vx: R() * 0.4 + 0.15,
        sw: R() * 6.28, sws: R() * 0.02 + 0.012, rot: R() * 6.28, vr: (R() - 0.5) * 0.04, flip: R() * 6.28, vf: R() * 0.05 + 0.02, o: R() * 0.25 + 0.7 };
    }
    function drawPetal(p) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.abs(Math.cos(p.flip)) * 0.75 + 0.25);
      var s = p.s; ctx.beginPath();
      ctx.moveTo(0, s * 0.55);
      ctx.bezierCurveTo(s * 0.62, s * 0.2, s * 0.5, -s * 0.5, s * 0.14, -s * 0.55);
      ctx.lineTo(0, -s * 0.38); ctx.lineTo(-s * 0.14, -s * 0.55);
      ctx.bezierCurveTo(-s * 0.5, -s * 0.5, -s * 0.62, s * 0.2, 0, s * 0.55);
      var g = ctx.createLinearGradient(0, s * 0.55, 0, -s * 0.55);
      g.addColorStop(0, "rgba(246,242,234," + p.o + ")"); g.addColorStop(1, "rgba(255,255,255," + p.o + ")");
      ctx.fillStyle = g; ctx.shadowColor = "rgba(0,0,0,.18)"; ctx.shadowBlur = 3; ctx.fill(); ctx.restore();
    }
    function stepPetal(p) { p.sw += p.sws; p.flip += p.vf; p.rot += p.vr; p.y += p.vy; p.x += p.vx + Math.sin(p.sw) * 0.6; return p.y > H + 20 || p.x > W + 30; }

    // 2) 민들레 홀씨
    function mkSeed(edge) {
      return { x: edge ? -30 - R() * 60 : R() * W, y: edge ? R() * H * 0.9 : R() * H, s: R() * 6 + 11, vx: R() * 0.35 + 0.25, vy: (R() - 0.6) * 0.18,
        sw: R() * 6.28, sws: R() * 0.012 + 0.006, rot: (R() - 0.5) * 0.6, o: R() * 0.3 + 0.6 };
    }
    function drawSeed(p) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + Math.sin(p.sw) * 0.25);
      var s = p.s; ctx.strokeStyle = "rgba(255,255,255," + p.o + ")"; ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, s * 0.9); ctx.stroke();               // 줄기
      ctx.fillStyle = "rgba(235,228,214," + p.o + ")"; ctx.beginPath(); ctx.ellipse(0, s * 0.95, 0.9, 1.8, 0, 0, 6.283); ctx.fill(); // 씨앗
      ctx.lineWidth = 0.45;
      for (var k = 0; k < 13; k++) {                                                           // 솜털
        var a = -Math.PI / 2 + (k - 6) * 0.24, len = s * (0.75 + 0.1 * Math.cos(k));
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len); ctx.stroke();
        ctx.beginPath(); ctx.arc(Math.cos(a) * len, Math.sin(a) * len, 0.6, 0, 6.283); ctx.fillStyle = "rgba(255,255,255," + p.o * 0.8 + ")"; ctx.fill();
      }
      ctx.restore();
    }
    function stepSeed(p) { p.sw += p.sws; p.x += p.vx + Math.sin(p.sw) * 0.15; p.y += p.vy + Math.cos(p.sw * 1.3) * 0.25; return p.x > W + 40 || p.y < -40 || p.y > H + 40; }

    // 3) 봄 햇살 반짝임
    function mkLight(bottom) {
      return { x: R() * W, y: bottom ? H + 10 : R() * H, r: R() * 2.2 + 0.8, vy: R() * 0.35 + 0.15, vx: (R() - 0.5) * 0.15,
        ph: R() * 6.28, phs: R() * 0.03 + 0.015, o: R() * 0.4 + 0.4 };
    }
    function drawLight(p) {
      var a = p.o * (0.45 + 0.55 * Math.abs(Math.sin(p.ph))), r = p.r * 4;
      var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      g.addColorStop(0, "rgba(255,246,222," + a + ")"); g.addColorStop(0.3, "rgba(255,236,200," + a * 0.45 + ")"); g.addColorStop(1, "rgba(255,230,190,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.283); ctx.fill();
    }
    function stepLight(p) { p.ph += p.phs; p.y -= p.vy; p.x += p.vx + Math.sin(p.ph * 0.5) * 0.1; return p.y < -20; }

    var conf = {
      petal: { n: 22, mk: mkPetal, draw: drawPetal, step: stepPetal },
      seed: { n: 14, mk: mkSeed, draw: drawSeed, step: stepSeed },
      light: { n: 45, mk: mkLight, draw: drawLight, step: stepLight }
    }[FX];
    if (conf) {
      for (var i = 0; i < conf.n; i++) ps.push(conf.mk(false));
      var frame = function () {
        if (visible) {
          ctx.clearRect(0, 0, W, H);
          if (FX === "light") ctx.globalCompositeOperation = "lighter";
          for (var i = 0; i < ps.length; i++) { if (conf.step(ps[i])) ps[i] = conf.mk(true); else conf.draw(ps[i]); }
          ctx.globalCompositeOperation = "source-over";
        }
        requestAnimationFrame(frame);
      };
      if (!window.matchMedia || !matchMedia("(prefers-reduced-motion: reduce)").matches) frame();
    }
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
