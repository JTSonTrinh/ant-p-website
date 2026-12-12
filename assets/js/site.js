/* ANT-P website: doi ngon ngu, menu di dong, bieu do bup song o phan mo dau */
(function () {
  "use strict";
  var root = document.documentElement;

  // ---------- ngon ngu ----------
  function setLang(lang, save) {
    if (lang !== "vi" && lang !== "en") lang = "vi";
    root.setAttribute("data-lang", lang);
    root.setAttribute("lang", lang);
    var t = root.getAttribute("data-title-" + lang);
    if (t) document.title = t;
    var d = root.getAttribute("data-desc-" + lang);
    var m = document.querySelector('meta[name="description"]');
    if (d && m) m.setAttribute("content", d);
    document.querySelectorAll("[data-set-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-set-lang") === lang ? "true" : "false");
    });
    // aria-label song ngu: phan tu co data-aria-vi / data-aria-en
    document.querySelectorAll("[data-aria-" + lang + "]").forEach(function (el) {
      el.setAttribute("aria-label", el.getAttribute("data-aria-" + lang));
    });
    if (save) { try { localStorage.setItem("antp-lang", lang); } catch (e) { /* bo qua */ } }
    if (window.__antpScope) window.__antpScope.relabel();
    try { document.dispatchEvent(new CustomEvent("antp:lang", { detail: lang })); } catch (e) { /* bo qua */ }
  }
  document.querySelectorAll("[data-set-lang]").forEach(function (b) {
    b.addEventListener("click", function () {
      setLang(b.getAttribute("data-set-lang"), true);
      var u = new URL(window.location.href);
      if (u.searchParams.has("lang")) { u.searchParams.delete("lang"); history.replaceState(null, "", u.toString()); }
    });
  });
  setLang(root.getAttribute("data-lang"), false);

  // ---------- menu di dong ----------
  var mb = document.querySelector(".menu-btn"), nav = document.querySelector(".nav");
  if (mb && nav) {
    mb.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      mb.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { nav.classList.remove("open"); mb.setAttribute("aria-expanded", "false"); });
    });
  }

  var y = document.querySelector("[data-year]");
  if (y) y.textContent = String(new Date().getFullYear());

  // ---------- bieu do bup song (mat cat mat phang E, chuan hoa, dB) ----------
  var svg = document.getElementById("scope-svg");
  if (!svg) return;
  var NS = "http://www.w3.org/2000/svg";
  var C = 200, R = 168, FLOOR = -40, N = 360;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // cac ham bup song (goc t tinh tu huong chinh, phia tren)
  function dipole(t) { // nua song, truc nam ngang -> cuc dai len / xuong
    var c = Math.cos(t);
    if (Math.abs(c) < 1e-6) return 0;
    return Math.abs(Math.cos(Math.PI / 2 * Math.sin(t)) / c);
  }
  function patch(t) {
    var c = Math.cos(t);
    return 0.88 * Math.pow((1 + c) / 2, 1.4) + 0.12 * c * c;
  }
  function yagi(t) { // 3 phan tu, buc xa dau cuoi Hansen-Woodyard, nhan bup phan tu dipole
    var kd = 2 * Math.PI * 0.2, beta = -(kd + Math.PI / 3), re = 0, im = 0;
    for (var n = 0; n < 3; n++) { var p = n * (kd * Math.cos(t) + beta); re += Math.cos(p); im += Math.sin(p); }
    return Math.sqrt(re * re + im * im) * dipole(t);
  }
  function horn(t) { // mat mo deu 1.5 lambda, he so nghieng (1 + cos) / 2
    var u = Math.PI * 1.5 * Math.sin(t);
    var s = Math.abs(u) < 1e-9 ? 1 : Math.sin(u) / u;
    return Math.abs(s) * (1 + Math.cos(t)) / 2;
  }
  var FUN = { dipole: dipole, patch: patch, yagi: yagi, horn: horn };

  function sample(f) {
    var a = [], mx = 0, i;
    for (i = 0; i < N; i++) { var v = f(i / N * 2 * Math.PI); a.push(v); if (v > mx) mx = v; }
    return a.map(function (v) {
      var db = v > 0 ? 20 * Math.log10(v / mx) : FLOOR;
      return Math.max(FLOOR, db);
    });
  }
  function rOf(db) { return R * (1 - db / FLOOR); }
  function pathOf(dbs) {
    var d = "";
    for (var i = 0; i < N; i++) {
      var t = i / N * 2 * Math.PI, r = rOf(dbs[i]);
      d += (i ? "L" : "M") + (C + r * Math.sin(t)).toFixed(2) + " " + (C - r * Math.cos(t)).toFixed(2);
    }
    return d + "Z";
  }
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(e);
    return e;
  }

  // luoi: vong 0 / -10 / -20 / -30 dB, nan hoa 30 do
  for (var a = 0; a < 360; a += 30) {
    var rad = a * Math.PI / 180;
    el("line", { "class": "spoke", x1: C, y1: C, x2: C + R * Math.sin(rad), y2: C - R * Math.cos(rad) });
  }
  [0, -10, -20, -30].forEach(function (db) {
    el("circle", { "class": db === 0 ? "ring ring-0" : "ring", cx: C, cy: C, r: rOf(db) });
    if (db < 0) {
      var tx = el("text", { "class": "lbl", x: C + 4, y: C - rOf(db) + 13 });
      tx.textContent = db + " dB";
    }
  });
  [[0, "0°"], [90, "90°"], [180, "180°"], [270, "−90°"]].forEach(function (p) {
    var rad = p[0] * Math.PI / 180, rr = R + 16;
    var tx = el("text", { "class": "lbl", x: C + rr * Math.sin(rad), y: C - rr * Math.cos(rad) + 4, "text-anchor": "middle" });
    tx.textContent = p[1];
  });
  var trace = el("path", { "class": "trace", d: "" });

  // so do tu cac bai kiem chung cua AntennaSim (docs/VALIDATION.md, docs/CST_COMPARISON.md)
  var DATA = {
    dipole: {
      title: { en: "Half-wave dipole, 1 GHz", vi: "Dipole nửa sóng, 1 GHz" },
      rows: [
        { en: "Directivity", vi: "Hệ số định hướng", v: "2.15", u: "dBi" },
        { en: "Beamwidth (−3 dB)", vi: "Độ rộng búp (−3 dB)", v: "78", u: "°" },
        { en: "Resonance vs theory", vi: "Cộng hưởng so lý thuyết", v: "+0.1", u: "%" }
      ]
    },
    patch: {
      title: { en: "Patch on FR4, 2.4 GHz band", vi: "Patch trên FR4, dải 2,4 GHz" },
      rows: [
        { en: "Realized gain", vi: "Độ lợi", v: "3.59", u: "dBi" },
        { en: "Return loss |S11|", vi: "Phản xạ |S11|", v: "−20.5", u: "dB" },
        { en: "Bandwidth (−10 dB)", vi: "Băng thông (−10 dB)", v: "57", u: "MHz" }
      ]
    },
    yagi: {
      title: { en: "3-element Yagi", vi: "Yagi 3 phần tử" },
      rows: [
        { en: "Directivity", vi: "Hệ số định hướng", v: "8.28", u: "dBi" },
        { en: "NEC-2 reference", vi: "Tham chiếu NEC-2", v: "7.95–8.11", u: "dBi" },
        { en: "Solver", vi: "Bộ giải", v: "MoM", u: "" }
      ]
    },
    horn: {
      title: { en: "Pyramidal horn 58 × 44 mm", vi: "Loa hình chóp 58 × 44 mm" },
      rows: [
        { en: "Directivity", vi: "Hệ số định hướng", v: "14.8", u: "dBi" },
        { en: "Balanis formula", vi: "Công thức Balanis", v: "14.5", u: "dBi" },
        { en: "Radiation efficiency", vi: "Hiệu suất bức xạ", v: "99.5", u: "%" }
      ]
    }
  };

  var curKey = "dipole", cur = sample(FUN.dipole), anim = 0;
  var dl = document.getElementById("scope-readout"), ttl = document.getElementById("scope-title");

  function fmt(v, lang) { return lang === "vi" ? v.replace(/\./g, ",") : v; }
  function relabel() {
    var lang = root.getAttribute("data-lang") || "vi", d = DATA[curKey];
    ttl.textContent = d.title[lang];
    dl.innerHTML = "";
    d.rows.forEach(function (r) {
      var box = document.createElement("div");
      var dt = document.createElement("dt"); dt.textContent = r[lang];
      var dd = document.createElement("dd"); dd.textContent = fmt(r.v, lang);
      if (r.u) { var s = document.createElement("small"); s.textContent = r.u; dd.appendChild(s); }
      box.appendChild(dt); box.appendChild(dd); dl.appendChild(box);
    });
  }
  window.__antpScope = { relabel: relabel };

  function show(key) {
    var from = cur.slice(), to = sample(FUN[key]);
    curKey = key; relabel();
    cancelAnimationFrame(anim);
    if (reduce) { cur = to; trace.setAttribute("d", pathOf(cur)); return; }
    var t0 = performance.now(), dur = 520;
    (function step(now) {
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      cur = from.map(function (v, i) { return v + (to[i] - v) * e; });
      trace.setAttribute("d", pathOf(cur));
      if (k < 1) anim = requestAnimationFrame(step);
    })(t0);
  }

  var tabs = document.querySelectorAll(".scope-tabs [role=tab]");
  tabs.forEach(function (b, idx) {
    b.addEventListener("click", function () {
      tabs.forEach(function (o) { o.setAttribute("aria-selected", o === b ? "true" : "false"); o.tabIndex = o === b ? 0 : -1; });
      show(b.getAttribute("data-ant"));
    });
    b.addEventListener("keydown", function (ev) {
      var j = ev.key === "ArrowRight" ? idx + 1 : ev.key === "ArrowLeft" ? idx - 1 : null;
      if (j === null) return;
      ev.preventDefault();
      var nb = tabs[(j + tabs.length) % tabs.length]; nb.focus(); nb.click();
    });
  });

  // ve ban dau: mot lan ve duong bup song
  trace.setAttribute("d", pathOf(cur));
  relabel();
  if (!reduce && trace.getTotalLength) {
    var L = trace.getTotalLength();
    trace.style.strokeDasharray = L; trace.style.strokeDashoffset = L; trace.style.fillOpacity = 0;
    trace.getBoundingClientRect();
    trace.style.transition = "stroke-dashoffset 1.4s cubic-bezier(.4,0,.2,1), fill-opacity .6s 1.1s";
    trace.style.strokeDashoffset = 0; trace.style.fillOpacity = 1;
    setTimeout(function () { trace.style.strokeDasharray = ""; trace.style.transition = ""; }, 1800);
  }
})();

/* Du an thuc te (anh / video tu assets/data/projects.json) + hop xem anh lon
   + demo mo phong (video tu assets/media/manifest.json). Khong co du lieu -> giu an. */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var SAFE = /^assets\/[A-Za-z0-9_\-./]+(\?v=[A-Za-z0-9]+)?$/; // chi duong dan tuong doi trong assets/ (+ ?v= chong bo nho dem)
  var CATS = {
    antenna: { vi: "Antenna", en: "Antenna" },
    pcb: { vi: "PCB", en: "PCB" },
    rf: { vi: "Sản phẩm RF", en: "RF products" },
    projects: { vi: "Dự án", en: "Projects" },
    testing: { vi: "Đo kiểm", en: "Testing" }
  };
  var PAGE = 8; // so anh hien luc dau, them PAGE moi lan bam "Xem them"

  function lang() { return root.getAttribute("data-lang") === "en" ? "en" : "vi"; }
  function safe(p) { return typeof p === "string" && SAFE.test(p) && p.indexOf("..") < 0; }
  function txt(v) { return v === null || v === undefined ? "" : String(v); }
  function h(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  // hai ban vi / en, CSS an ban khong dung
  function bi(parent, vi, en, cls) {
    var a = h("span", cls, vi), b = h("span", cls, en || vi);
    a.setAttribute("data-l", "vi"); b.setAttribute("data-l", "en");
    parent.appendChild(a); parent.appendChild(b);
  }
  function aria(el, vi, en) {
    el.setAttribute("data-aria-vi", vi); el.setAttribute("data-aria-en", en);
    el.setAttribute("aria-label", lang() === "en" ? en : vi);
  }
  function getJSON(url) {
    if (!window.fetch) return Promise.resolve(null);
    return fetch(url, { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }
  function svgIcon(d) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
  }
  var ICON_PLAY = svgIcon("M8 5v14l11-7z"), ICON_PAUSE = svgIcon("M7 5h4v14H7zM13 5h4v14h-4z");

  // ---------- du an thuc te ----------
  var sec = document.getElementById("projects");
  if (sec) getJSON("assets/data/projects.json").then(initProjects);

  var all = [], view = [], shown = 0, cat = "all";
  var grid = document.getElementById("pj-grid"), more = document.getElementById("pj-more");

  function validItem(it) {
    if (!it || !CATS[it.category] || !safe(it.src) || !safe(it.thumb)) return false;
    if (it.type === "video") return true;
    it.type = "image";
    return true;
  }
  function capOf(it) {
    var c = CATS[it.category], vi = txt(it.caption_vi).trim(), en = txt(it.caption_en).trim();
    if (!vi && !en) return { vi: c.vi, en: c.en, empty: true };
    return { vi: vi || en, en: en || vi, empty: false };
  }

  function initProjects(data) {
    if (!Array.isArray(data)) return;
    all = data.filter(validItem);
    if (!all.length) return;
    var counts = { all: all.length };
    all.forEach(function (it) { counts[it.category] = (counts[it.category] || 0) + 1; });
    var bar = sec.querySelector(".pj-filter"), used = 0;
    bar.querySelectorAll("button[data-cat]").forEach(function (b) {
      var k = b.getAttribute("data-cat"), n = counts[k] || 0;
      b.hidden = !n;
      if (n && k !== "all") used++;
      b.querySelector("small").textContent = String(n);
      b.addEventListener("click", function () { setCat(k); });
    });
    bar.hidden = used < 2; // chi mot nhom -> khong can nut loc
    more.addEventListener("click", function () {
      var first = shown;
      shown = Math.min(view.length, shown + PAGE);
      renderGrid();
      var btn = grid.querySelectorAll(".pj-item")[first];
      if (btn) btn.focus();
    });
    sec.hidden = false;
    var nl = document.getElementById("nav-projects");
    if (nl) nl.hidden = false;
    setCat("all");
    // lien ket truc tiep: #projects hoac #pj-<id> (mo san anh)
    var m = /^#pj-([A-Za-z0-9_-]+)$/.exec(location.hash);
    var jump = function () { sec.scrollIntoView({ behavior: "instant", block: "start" }); };
    if (location.hash === "#projects") jump();
    else if (m) {
      var i = indexOfId(m[1]);
      if (i >= 0) { jump(); openLB(i); }
    }
  }
  function indexOfId(id) {
    for (var i = 0; i < view.length; i++) if (view[i].id === id) return i;
    return -1;
  }
  function setCat(k) {
    cat = k;
    sec.querySelectorAll(".pj-filter button[data-cat]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-cat") === k ? "true" : "false");
    });
    view = all.filter(function (it) { return k === "all" || it.category === k; });
    shown = Math.min(view.length, PAGE);
    renderGrid();
  }
  function renderGrid() {
    grid.textContent = "";
    view.slice(0, shown).forEach(function (it, i) {
      var li = h("li"), b = h("button", "pj-item"), ph = h("span", "pj-ph"), img = h("img"), cap = capOf(it);
      b.type = "button";
      img.src = it.thumb; img.alt = ""; img.loading = "lazy"; img.decoding = "async";
      img.width = 640; img.height = 480;
      ph.appendChild(img);
      if (it.type === "video") ph.appendChild(h("span", "pj-play"));
      b.appendChild(ph);
      if (!cap.empty && cat === "all") bi(b, CATS[it.category].vi, CATS[it.category].en, "pj-kick");
      bi(b, cap.vi, cap.en, "pj-cap");
      if (it.type === "video") bi(b, " (video)", " (video)", "sr");
      b.addEventListener("click", function () { openLB(i); });
      li.appendChild(b);
      grid.appendChild(li);
    });
    var rest = view.length - shown;
    more.hidden = rest <= 0;
    more.querySelector("small").textContent = rest > 0 ? "(" + rest + ")" : "";
  }

  // ---------- hop xem anh lon: Esc dong, mui ten chuyen anh, giu focus ben trong ----------
  var lb = document.getElementById("lb"), lbMedia = document.getElementById("lb-media");
  var lbCap = document.getElementById("lb-cap"), lbCount = document.getElementById("lb-count");
  var lbIdx = 0, lastFocus = null, prevHash = "", outside = [];
  if (lb) {
    lb.querySelector(".lb-close").addEventListener("click", closeLB);
    lb.querySelector(".lb-prev").addEventListener("click", function () { step(-1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { step(1); });
    // bam ra nen toi (khong phai anh / nut) -> dong
    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.classList.contains("lb-stage") || e.target === lbMedia) closeLB();
    });
    var tx = null, ty = 0; // vuot trai / phai tren dien thoai
    lb.addEventListener("touchstart", function (e) {
      if (e.touches.length === 1) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }
    }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
      tx = null;
      if (Math.abs(dx) > 50 && Math.abs(dy) < 60 && e.target.tagName !== "VIDEO") step(dx < 0 ? 1 : -1);
    });
  }
  function focusables() {
    return Array.prototype.filter.call(lb.querySelectorAll("button, video[controls]"), function (el) {
      return !el.hidden && el.offsetParent !== null;
    });
  }
  function onKey(e) {
    if (e.key === "Escape") { e.preventDefault(); closeLB(); return; }
    if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && e.target.tagName !== "VIDEO") {
      e.preventDefault(); step(e.key === "ArrowRight" ? 1 : -1); return;
    }
    if (e.key === "Tab") {
      var f = focusables();
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || !lb.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !lb.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
    }
  }
  function onFocusIn(e) { if (!lb.contains(e.target)) lb.querySelector(".lb-close").focus(); }
  function openLB(i) {
    if (!lb || !view.length) return;
    lastFocus = document.activeElement;
    prevHash = location.hash;
    lb.hidden = false;
    root.classList.add("lb-open");
    // vung ngoai hop: khong focus / khong doc duoc khi dang mo
    outside = [document.querySelector(".site-head"), document.getElementById("main"), document.querySelector(".site-foot")]
      .filter(function (el) { return el; });
    outside.forEach(function (el) { el.setAttribute("aria-hidden", "true"); el.inert = true; });
    document.addEventListener("keydown", onKey);
    document.addEventListener("focusin", onFocusIn);
    var one = view.length < 2;
    lb.querySelector(".lb-prev").hidden = one;
    lb.querySelector(".lb-next").hidden = one;
    show(i);
    lb.querySelector(".lb-close").focus();
  }
  function closeLB() {
    if (!lb || lb.hidden) return;
    lbMedia.textContent = ""; // dung video neu co
    lb.hidden = true;
    root.classList.remove("lb-open");
    outside.forEach(function (el) { el.removeAttribute("aria-hidden"); el.inert = false; });
    document.removeEventListener("keydown", onKey);
    document.removeEventListener("focusin", onFocusIn);
    try { history.replaceState(null, "", location.pathname + location.search + (prevHash && prevHash.indexOf("#pj-") !== 0 ? prevHash : "")); } catch (e) { /* bo qua */ }
    // tra focus ve o anh vua mo (neu "Xem them" da hien no) hoac phan tu cu
    var btns = grid.querySelectorAll(".pj-item");
    var target = btns[lbIdx] || lastFocus;
    if (target && target.focus) target.focus();
  }
  function step(d) { if (view.length > 1) show((lbIdx + d + view.length) % view.length); }
  function show(i) {
    lbIdx = i;
    var it = view[i], cap = capOf(it);
    if (i >= shown) { shown = Math.min(view.length, i + 1); renderGrid(); }
    lbMedia.textContent = "";
    if (it.type === "video") {
      var v = h("video");
      v.controls = true; v.muted = true; v.loop = true; v.playsInline = true; v.preload = "metadata";
      v.setAttribute("playsinline", "");
      if (safe(it.poster)) v.poster = it.poster;
      if (safe(it.webm)) { var s1 = h("source"); s1.src = it.webm; s1.type = 'video/webm; codecs="vp9"'; v.appendChild(s1); }
      var s2 = h("source"); s2.src = it.src; s2.type = "video/mp4"; v.appendChild(s2);
      if (it.w && it.h) { v.width = it.w; v.height = it.h; }
      v.setAttribute("aria-label", cap[lang()]);
      lbMedia.appendChild(v);
      if (!reduce) { var p = v.play(); if (p && p.catch) p.catch(function () { /* bo qua */ }); }
    } else {
      var img = h("img");
      img.alt = cap[lang()]; img.decoding = "async";
      if (it.w && it.h) { img.width = it.w; img.height = it.h; }
      img.src = it.thumb; // hien ngay ban nho da co trong bo nho dem, roi doi sang ban lon
      var full = new Image();
      full.onload = function () { if (view[lbIdx] === it) img.src = it.src; };
      full.src = it.src;
      lbMedia.appendChild(img);
      var nx = view[(i + 1) % view.length]; // tai truoc anh ke tiep
      if (nx && nx.type === "image") (new Image()).src = nx.src;
    }
    lbCap.textContent = "";
    if (!cap.empty) bi(lbCap, CATS[it.category].vi, CATS[it.category].en, "pj-kick");
    bi(lbCap, cap.vi, cap.en);
    lbCount.textContent = (i + 1) + " / " + view.length;
    try { history.replaceState(null, "", location.pathname + location.search + "#pj-" + it.id); } catch (e) { /* bo qua */ }
  }
  document.addEventListener("antp:lang", function () {
    if (!lb || lb.hidden || !view[lbIdx]) return;
    var m = lbMedia.firstChild, c = capOf(view[lbIdx])[lang()];
    if (m && m.tagName === "IMG") m.alt = c;
    else if (m) m.setAttribute("aria-label", c);
  });

  // ---------- demo mo phong ----------
  var demos = document.getElementById("sim-demos");
  if (demos) getJSON("assets/media/manifest.json").then(initDemos);

  function clipsOf(m) {
    if (Array.isArray(m)) return m;
    if (m && typeof m === "object") {
      var keys = ["clips", "videos", "items", "media"];
      for (var i = 0; i < keys.length; i++) if (Array.isArray(m[keys[i]])) return m[keys[i]];
    }
    return [];
  }
  function mediaPath(v, fallback) {
    v = txt(v);
    if (v && v.indexOf("/") < 0) v = "assets/media/" + v;
    if (v && safe(v)) return v;
    return fallback;
  }
  // gia tri so: dau thap phan phay cho tieng Viet
  function fmtVal(v, l) { return l === "vi" && /^[−\-+~≈<>]?\s?\d/.test(v) ? v.replace(/(\d)\.(\d)/g, "$1,$2") : v; }
  function kvList(kv) {
    var out = [];
    function add(lv, le, v, u) {
      v = txt(v); u = txt(u);
      if (!v && !lv && !le) return;
      out.push({ vi: txt(lv), en: txt(le || lv), v: v + (u ? " " + u : "") });
    }
    if (Array.isArray(kv)) {
      kv.forEach(function (x) {
        if (x === null || x === undefined) return;
        if (typeof x !== "object") add("", "", x);
        else if (Array.isArray(x)) add(x[0], x[0], x[1], x[2]);
        else {
          var val = x.value !== undefined ? x.value : x.v;
          var lv = x.label_vi || x.key_vi || x.name_vi || x.label || x.key || x.name || "";
          var le = x.label_en || x.key_en || x.name_en || x.label || x.key || x.name || "";
          if (val === undefined && (x.vi || x.en)) out.push({ vi: "", en: "", v: "", tv: txt(x.vi || x.en), te: txt(x.en || x.vi) });
          else add(lv || x.vi, le || x.en, val, x.unit || x.u);
        }
      });
    } else if (kv && typeof kv === "object") {
      Object.keys(kv).forEach(function (k) {
        var v = kv[k];
        if (v && typeof v === "object") add(v.label_vi || k, v.label_en || k, v.value !== undefined ? v.value : v.v, v.unit || v.u);
        else add(k, k, v);
      });
    }
    return out;
  }

  var vids = [], io = null;
  // tu chay khi nhin thay; giam chuyen dong / tiet kiem du lieu -> chi poster + nut phat
  var autoMode = !reduce && !saveData && "IntersectionObserver" in window;
  function initDemos(m) {
    var list = clipsOf(m), ul = document.getElementById("demo-grid");
    list.forEach(function (c) {
      if (!c || typeof c !== "object") return;
      var name = txt(c.name);
      if (!/^[A-Za-z0-9_-]+$/.test(name)) return;
      var base = "assets/media/" + name;
      var mp4 = mediaPath(c.mp4, base + ".mp4"), webm = mediaPath(c.webm, base + ".webm");
      var poster = mediaPath(c.poster, base + "-poster.webp");
      var tvi = txt(c.title_vi || c.title || name), ten = txt(c.title_en || c.title || tvi);
      var li = h("li", "demo"), box = h("div", "demo-media"), v = h("video");
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = "none"; v.poster = poster;
      v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
      v.setAttribute("aria-label", tvi); v.setAttribute("data-aria-vi", tvi); v.setAttribute("data-aria-en", ten);
      var s1 = h("source"); s1.src = webm; s1.type = 'video/webm; codecs="vp9"';
      var s2 = h("source"); s2.src = mp4; s2.type = "video/mp4";
      v.appendChild(s1); v.appendChild(s2);
      // poster hoac ca hai nguon loi (clip chua xuat xong...) -> bo the nay; het the -> an ca khoi
      var drop = function () {
        if (!li.parentNode) return;
        if (io) io.unobserve(v);
        li.remove();
        if (!ul.children.length) demos.hidden = true;
      };
      s2.addEventListener("error", drop);
      var probe = new Image();
      probe.onerror = drop;
      probe.src = poster;
      var btn = h("button", "demo-btn");
      btn.type = "button";
      box.appendChild(v); box.appendChild(btn);
      li.appendChild(box);
      var t = h("h4"); bi(t, tvi, ten); li.appendChild(t);
      var cvi = txt(c.caption_vi || c.caption), cen = txt(c.caption_en || c.caption || cvi);
      if (cvi || cen) { var p = h("p"); bi(p, cvi || cen, cen); li.appendChild(p); }
      var kv = kvList(c.highlights || c.key_values);
      if (kv.length) {
        var dl = h("dl", "demo-kv");
        kv.forEach(function (r) {
          var d = h("div"), dt = h("dt"), dd = h("dd");
          if (r.tv !== undefined) { bi(dd, r.tv, r.te); d.appendChild(dd); dl.appendChild(d); return; }
          if (r.vi || r.en) { bi(dt, r.vi, r.en); d.appendChild(dt); }
          bi(dd, fmtVal(r.v, "vi"), fmtVal(r.v, "en"));
          d.appendChild(dd); dl.appendChild(d);
        });
        li.appendChild(dl);
      }
      ul.appendChild(li);
      var st = { v: v, btn: btn, user: false, seen: false };
      v.__st = st;
      btn.addEventListener("click", function () {
        if (v.paused) { st.user = false; play(st); }
        else { st.user = true; v.pause(); }
      });
      v.addEventListener("play", function () { setBtn(st); });
      v.addEventListener("pause", function () { setBtn(st); });
      setBtn(st);
      vids.push(st);
    });
    if (!ul.children.length) return;
    demos.hidden = false;
    if (!autoMode) return;
    io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        var st = e.target.__st;
        if (e.isIntersecting && e.intersectionRatio >= 0.5) { if (!st.user) play(st); }
        else if (!st.v.paused) st.v.pause();
      });
    }, { threshold: [0, 0.5] });
    vids.forEach(function (st) { io.observe(st.v); });
  }
  function play(st) {
    var p = st.v.play();
    if (p && p.catch) p.catch(function () { setBtn(st); });
  }
  function setBtn(st) {
    var playing = !st.v.paused;
    st.btn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
    st.btn.classList.toggle("big", !autoMode && !playing && !st.v.currentTime);
    if (playing) aria(st.btn, "Tạm dừng video", "Pause video");
    else aria(st.btn, "Phát video", "Play video");
  }
})();
