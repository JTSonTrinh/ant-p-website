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
    if (save) { try { localStorage.setItem("antp-lang", lang); } catch (e) { /* bo qua */ } }
    if (window.__antpScope) window.__antpScope.relabel();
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
