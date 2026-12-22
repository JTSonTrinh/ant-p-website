/* ANT-P: ngon ngu, menu, song cua mang antenna, demo ANT-S, soan thu. Khong gui du lieu di dau. */
(function () {
  "use strict";
  var R = document.documentElement, $ = function (i) { return document.getElementById(i); };
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var lang = function () { return R.getAttribute("data-lang") === "en" ? "en" : "vi"; };
  var it = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nho = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* khong co bo nho */ } } };
  var so = function (v) { return lang() === "vi" ? String(v).replace(/\./g, ",") : String(v); };
  var khiDoi = [];

  /* ---- ngon ngu ---- */
  function datNgu(l, luu) {
    R.setAttribute("data-lang", l); R.setAttribute("lang", l);
    if (!document.querySelector("[data-trang]")) document.title = R.getAttribute("data-title-" + l);
    var m = document.querySelector('meta[name="description"]'); if (m) m.content = R.getAttribute("data-desc-" + l);
    all("[data-set-lang]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.setLang === l)); });
    all("option[data-vi]").forEach(function (o) { o.textContent = o.getAttribute("data-" + l); });
    if (luu) nho.set("antp-lang", l);
    khiDoi.forEach(function (f) { f(); });
  }
  all("[data-set-lang]").forEach(function (b) { b.addEventListener("click", function () { datNgu(b.dataset.setLang, true); }); });

  /* ---- menu ---- */
  var mo = document.querySelector(".mo"), nav = $("nav");
  function dong() { nav.classList.remove("mo-ra"); mo.setAttribute("aria-expanded", "false"); }
  mo.addEventListener("click", function () { mo.setAttribute("aria-expanded", String(nav.classList.toggle("mo-ra"))); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) dong(); });
  all("[data-year]").forEach(function (y) { y.textContent = new Date().getFullYear(); });

  /* ---- anh lon dau trang: tu chuyen sau 7 giay, dung khi re chuot, co nut dung ---- */
  var tt = $("truot");
  if (tt) (function () {
    var ts = all("[data-tam]", tt), i = 0, vach = tt.querySelector(".vach i"), nghi = false;
    function chay() { tt.classList.remove("chay"); void tt.offsetWidth; if (!it) tt.classList.add("chay"); }
    function den(n) {
      i = (n + ts.length) % ts.length;
      ts.forEach(function (x, j) { if (j === i) { x.classList.add("on"); x.removeAttribute("inert"); } else { x.classList.remove("on"); x.setAttribute("inert", ""); } });
      tt.querySelector("[data-dem]").textContent = "0" + (i + 1); chay();
    }
    function dat(v) { if (v) tt.classList.add("nghi"); else tt.classList.remove("nghi"); }
    var nut = tt.querySelector("[data-nghi]"); nut.hidden = it;
    nut.addEventListener("click", function () { nghi = !nghi; nut.setAttribute("aria-pressed", String(nghi)); dat(nghi); });
    tt.querySelector("[data-truoc]").addEventListener("click", function () { den(i - 1); });
    tt.querySelector("[data-sau]").addEventListener("click", function () { den(i + 1); });
    vach.addEventListener("animationend", function () { den(i + 1); });
    tt.addEventListener("focusin", function () { dat(true); }); tt.addEventListener("focusout", function () { dat(nghi); });
    tt.addEventListener("mouseenter", function () { dat(true); }); tt.addEventListener("mouseleave", function () { dat(nghi); });
    var x0 = null; tt.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    tt.addEventListener("touchend", function (e) { if (x0 === null) return; var d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 50) den(i + (d < 0 ? 1 : -1)); });
    chay();
  })();

  /* ---- song cua mang N nguon diem ----
     Truong tai moi diem = tong cos(k r_n - wt + phi_n) / sqrt(r_n). Tinh san phan thuc, phan ao; moi khung hinh chi xoay pha. */
  var khung = $("song");
  if (khung) (function () {
    var cv = khung.querySelector("canvas"), g = cv.getContext("2d"), thanh = $("goc"), ra = $("goc-so");
    var tam = document.createElement("canvas"), gt = tam.getContext("2d");
    var W, H, N, S = 4, im, re, am, cs, sn, x0, d, goc = +thanh.value, pha = 0.6, thay = true, chay = 0, truoc = 0;
    var GIAY = [255, 255, 255], DO = [192, 46, 38], LAM = [36, 104, 158];
    function dung() {
      var w = khung.clientWidth, h = khung.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (!w || !h) return;
      cv.width = w * dpr; cv.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      W = Math.ceil(w / S); H = Math.ceil(h / S); tam.width = W; tam.height = H; im = gt.createImageData(W, H);
      N = w > 900 ? 16 : 8;
      var lam = w > 900 ? 60 : 44; d = lam / 2; x0 = w / 2 - (N - 1) * d / 2;
      all("[data-n]").forEach(function (s) { s.textContent = N; });
      var k = 2 * Math.PI / lam, M = W * H, n, x, y, i;
      cs = []; sn = []; re = new Float32Array(M); am = new Float32Array(M);
      for (n = 0; n < N; n++) {
        var c = new Float32Array(M), s = new Float32Array(M), xs = x0 + n * d;
        for (y = 0, i = 0; y < H; y++) for (x = 0; x < W; x++, i++) {
          var dx = x * S + S / 2 - xs, dy = h - (y * S + S / 2), r = Math.sqrt(dx * dx + dy * dy) + 5, a = 1 / Math.sqrt(r);
          c[i] = a * Math.cos(k * r); s[i] = a * Math.sin(k * r);
        }
        cs.push(c); sn.push(s);
      }
      lai();
    }
    function lai() {
      var b = Math.PI * Math.sin(goc * Math.PI / 180), M = W * H, n, i;
      re.fill(0); am.fill(0);
      for (n = 0; n < N; n++) {
        var p = Math.cos(b * n), q = Math.sin(b * n), c = cs[n], s = sn[n];
        for (i = 0; i < M; i++) { re[i] += c[i] * p - s[i] * q; am[i] += c[i] * q + s[i] * p; }
      }
      chu(); ve();
    }
    function chu() {
      var lech = (180 * Math.sin(goc * Math.PI / 180)).toFixed(1).replace("-", "−"), gd = String(goc).replace("-", "−");
      ra.textContent = lang() === "vi" ? "Góc " + gd + "°, lệch pha " + so(lech) + "° mỗi phần tử" : "Angle " + gd + "°, phase step " + lech + "° per element";
    }
    function ve() {
      var c = Math.cos(pha), s = Math.sin(pha), D = im.data, G = N > 8 ? 2.5 : 2.8, i, j, v, u, m;
      for (i = 0, j = 0; i < re.length; i++, j += 4) {
        v = (re[i] * c + am[i] * s) * G; u = v < 0 ? -v : v; u = u / (0.45 + u); m = v > 0 ? DO : LAM;
        D[j] = GIAY[0] + (m[0] - GIAY[0]) * u; D[j + 1] = GIAY[1] + (m[1] - GIAY[1]) * u; D[j + 2] = GIAY[2] + (m[2] - GIAY[2]) * u; D[j + 3] = 255;
      }
      gt.putImageData(im, 0, 0);
      var w = khung.clientWidth, h = khung.clientHeight;
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(tam, 0, 0, W, H, 0, 0, W * S, H * S);
      g.fillStyle = "#15233f";
      for (i = 0; i < N; i++) g.fillRect(x0 + i * d - 3, h - 15, 6, 15);
    }
    function buoc(t) {
      chay = 0; if (!thay || document.hidden || !re) return;
      if (t - truoc > 30) { pha += Math.min(60, t - truoc) * 0.0032; truoc = t; ve(); }
      chay = requestAnimationFrame(buoc);
    }
    function di() { if (!it && !chay) chay = requestAnimationFrame(buoc); }
    function quay(v) { goc = Math.max(-55, Math.min(55, Math.round(v))); thanh.value = goc; if (re) lai(); }
    thanh.addEventListener("input", function () { quay(+thanh.value); });
    var keo = false;
    function tro(e) { var b = khung.getBoundingClientRect(); quay(Math.atan2(e.clientX - b.left - b.width / 2, Math.max(40, b.bottom - e.clientY)) * 180 / Math.PI); }
    khung.addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse") e.preventDefault(); keo = true; tro(e); });
    window.addEventListener("pointermove", function (e) { if (keo) tro(e); });
    ["pointerup", "pointercancel"].forEach(function (n) { window.addEventListener(n, function () { keo = false; }); });
    khiDoi.push(function () { if (re) chu(); });
    if (window.ResizeObserver) { var cu = 0, ro = new ResizeObserver(function () { var w = khung.clientWidth * 10000 + khung.clientHeight; if (w !== cu) { cu = w; dung(); } }); ro.observe(khung); } else { dung(); window.addEventListener("resize", dung); }
    if (window.IntersectionObserver) { var io = new IntersectionObserver(function (e) { thay = e[0].isIntersecting; if (thay) di(); }); io.observe(khung); }
    document.addEventListener("visibilitychange", di);
    dung(); di();
  })();

  /* ---- demo ANT-S ---- */
  var kho = $("phim-du-lieu");
  if (kho) (function () {
    var K = JSON.parse(kho.textContent), v = $("phim"), nut = $("phat"), bs = all("[data-clip]"), cur = 0, nap = -1, trong = false, dung = it;
    function chu() {
      var c = K.clips[cur], e = lang() === "en" ? 1 : 0, dl = $("phim-so"); dl.textContent = "";
      c.s.forEach(function (h) {
        var o = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd"), u = document.createElement("small");
        dt.textContent = h[e]; dd.textContent = so(h[2]); if (h[3]) { u.textContent = " " + h[3]; dd.appendChild(u); } o.appendChild(dt); o.appendChild(dd); dl.appendChild(o);
      });
      $("phim-chu").textContent = c.c[e]; v.setAttribute("aria-label", c.t[e]);
    }
    function tai() {
      if (nap === cur) return; nap = cur; v.textContent = "";
      [["webm", "video/webm"], ["mp4", "video/mp4"]].forEach(function (f) { var s = document.createElement("source"); s.src = K.base + K.clips[cur].n + "." + f[0]; s.type = f[1]; v.appendChild(s); });
      v.load();
    }
    function phat() { tai(); var p = v.play(); if (p && p.catch) p.catch(function () { /* trinh duyet chan tu phat: con nut Phat */ }); }
    function chon(i, tay) {
      cur = i; v.pause(); v.poster = K.base + K.clips[i].n + "-poster.webp"; bs.forEach(function (b, j) { b.setAttribute("aria-pressed", String(i === j)); }); chu();
      if (tay && !it) dung = false; if (trong && !dung) phat(); else { nap = -1; v.textContent = ""; v.load(); }
    }
    bs.forEach(function (b, i) { b.addEventListener("click", function () { chon(i, true); }); });
    nut.addEventListener("click", function () { if (v.paused) { dung = false; phat(); } else { dung = true; v.pause(); } });
    v.addEventListener("play", function () { nut.classList.add("chay"); }); v.addEventListener("pause", function () { nut.classList.remove("chay"); });
    if (window.IntersectionObserver) { var io = new IntersectionObserver(function (e) { trong = e[0].isIntersecting; if (trong && !dung) phat(); else if (!trong) v.pause(); }, { threshold: 0.35 }); io.observe(v); }
    khiDoi.push(chu); chu();
  })();

  /* ---- soan thu: ghep noi dung thanh mot email, nguoi xem tu gui ---- */
  var f = $("soan");
  if (f) (function () {
    var KHOA = "antp-thu", cd = $("chu-de"), o = all("input,textarea,select", f), bao = $("bao"), goc = bao.innerHTML;
    var cu = {}; try { cu = JSON.parse(nho.get(KHOA) || "{}") || {}; } catch (e) { cu = {}; }
    o.forEach(function (x) { if (x.id in cu) { if (x.type === "checkbox") x.checked = !!cu[x.id]; else x.value = cu[x.id]; } });
    if (cd.selectedIndex < 0) cd.selectedIndex = 0; // chu de cu da luu khong con trong danh sach
    function noi() {
      var l = lang(), T = function (v, e) { return l === "vi" ? v : e; }, r = [T("Chào ANT-P,", "Hello ANT-P,"), "", T("Cần: ", "We need: ") + cd.options[cd.selectedIndex].text];
      [["dai", T("Dải tần: ", "Bands: ")], ["co", T("Đang có: ", "We have: ")]].forEach(function (p) {
        var x = all('input[name="' + p[0] + '"]:checked', f).map(function (i) { return i.getAttribute("data-" + l); }); if (x.length) r.push(p[1] + x.join(", "));
      });
      if ($("han").value.trim()) r.push(T("Cần xong: ", "Needed by: ") + $("han").value.trim());
      if ($("ta").value.trim()) r.push("", $("ta").value.trim());
      return { s: "ANT-P – " + cd.options[cd.selectedIndex].text, b: r.join("\n") };
    }
    function cap() {
      var n = noi(), m = $("mo-thu"), d = {}; m.href = m.href.split("?")[0] + "?subject=" + encodeURIComponent(n.s) + "&body=" + encodeURIComponent(n.b.replace(/\n/g, "\r\n"));
      o.forEach(function (x) { d[x.id] = x.type === "checkbox" ? x.checked : x.value; }); nho.set(KHOA, JSON.stringify(d));
    }
    f.addEventListener("input", function () { bao.innerHTML = goc; cap(); }); f.addEventListener("submit", function (e) { e.preventDefault(); });
    $("chep").addEventListener("click", function () {
      var n = noi(), ok = function () { bao.textContent = lang() === "vi" ? "Đã chép. Dán vào email và gửi tới contact@ant-p.com." : "Copied. Paste it into an email to contact@ant-p.com."; },
        ko = function () { bao.textContent = n.b; };
      try { navigator.clipboard.writeText(n.b).then(ok, ko); } catch (e) { ko(); }
    });
    var chuDe = function (k) { cd.value = k; cap(); };
    try { var k = sessionStorage.getItem("antp-chu-de"); if (k) { cd.value = k; sessionStorage.removeItem("antp-chu-de"); } } catch (e) { /* bo qua */ }
    window.__chuDe = chuDe; khiDoi.push(cap);
  })();
  document.addEventListener("click", function (e) {
    var l = e.target.closest("[data-topic]"); if (!l) return;
    if (window.__chuDe) window.__chuDe(l.dataset.topic); else { try { sessionStorage.setItem("antp-chu-de", l.dataset.topic); } catch (x) { /* bo qua */ } }
  });

  datNgu(lang(), false);

  /* ---- chi co o ban xem thu: nhieu trang trong mot tep, va thanh doi nut ANT-S ---- */
  var tr = all("[data-trang]");
  if (tr.length) (function () {
    function di(cuon) {
      var h = location.hash.slice(1), dich = null, t = tr.filter(function (x) { return x.dataset.trang === h; })[0];
      if (!t && h) { dich = $(h); t = dich && dich.closest("[data-trang]"); }
      t = t || tr[0]; var moiTrang = t.hidden; tr.forEach(function (x) { x.hidden = x !== t; });
      all("#nav a").forEach(function (a) { var k = a.getAttribute("href").slice(1), on = k === t.dataset.trang; if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
      if (dich && t.contains(dich)) dich.scrollIntoView({ behavior: "auto" }); else if (moiTrang || cuon) window.scrollTo({ top: 0, behavior: "auto" });
    }
    window.addEventListener("hashchange", function () { di(true); });
    document.addEventListener("click", function (e) { var a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute("href") === location.hash) di(true); });
    di(false);
  })();
})();
