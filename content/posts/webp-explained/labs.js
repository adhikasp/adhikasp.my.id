/* Interactive labs for the WebP post. Plain canvas + DOM, no libraries.
   Mount points: <div class="lab" data-lab="predict|quant|lossless|compare">. */
(function () {
  "use strict";
  var URLS = JSON.parse(document.getElementById("lab-urls").textContent);
  var MAN = JSON.parse(document.getElementById("lab-manifest").textContent);

  var css = document.createElement("style");
  css.textContent = [
    ".lab{margin:1.6rem 0;padding:.9rem;border:1px solid var(--line-strong,#d4d4cf);border-radius:10px;background:var(--surface,#f5f5f3);font-size:.9rem;line-height:1.4}",
    ".lab *{box-sizing:border-box}",
    ".lab h4{margin:0 0 .5rem;font-size:.95rem}",
    ".lab canvas{margin:0;display:block;width:100%;height:auto;image-rendering:pixelated;border-radius:4px;background:#000}",
    ".lab .row{display:flex;flex-wrap:wrap;gap:.6rem;align-items:center;margin:.5rem 0}",
    ".lab .row>label{display:flex;gap:.4rem;align-items:center}",
    ".lab button,.lab select{font:inherit;padding:.25rem .6rem;border:1px solid var(--line-strong,#d4d4cf);border-radius:6px;background:var(--bg,#fff);color:var(--text,#222);cursor:pointer}",
    ".lab button[aria-pressed=true]{background:var(--accent,#4338ca);border-color:var(--accent,#4338ca);color:#fff}",
    ".lab input[type=range]{flex:1;min-width:8rem;accent-color:var(--accent,#4338ca)}",
    ".lab .muted{color:var(--muted,#6b7280)}",
    ".lab .mono{font-family:var(--font-mono,monospace)}",
    ".lab .two{display:grid;grid-template-columns:1fr 1fr;gap:.6rem}",
    ".lab .cap{font-size:.8rem;color:var(--muted,#6b7280);margin-top:.2rem}",
    ".lab .pr{display:grid;grid-template-columns:3.6rem 3.6rem 6.2rem 1fr;gap:.5rem;align-items:center;padding:.3rem .4rem;border-radius:6px;border:1px solid transparent}",
    ".lab .pr.best{border-color:var(--accent,#4338ca);background:var(--accent-soft,#eef0ff)}",
    ".lab .pr canvas{width:3.6rem;height:3.6rem}",
    ".lab .pr .bar{height:.7rem;border-radius:3px;background:var(--accent,#4338ca);min-width:2px}",
    ".lab .pr .nm{font-weight:600}",
    ".lab .bars button{display:grid;grid-template-columns:9.5rem 1fr 3.6rem;gap:.5rem;align-items:center;width:100%;text-align:left;margin:.15rem 0;background:var(--bg,#fff);color:var(--text,#222)}",
    ".lab .bars button[aria-pressed=true]{background:var(--accent-soft,#eef0ff);color:var(--text,#222);border-color:var(--accent,#4338ca)}",
    ".lab .bars .b{height:.8rem;border-radius:3px;background:var(--accent,#4338ca)}",
    ".lab .coef{display:grid;grid-template-columns:repeat(8,1fr);gap:1px;font-family:var(--font-mono,monospace);font-size:.7rem;text-align:center}",
    ".lab .coef span{padding:.15rem 0;background:var(--bg,#fff);border-radius:2px}",
    ".lab .coef span.z{color:var(--muted,#6b7280);opacity:.45}",
    ".lab .wipe{position:relative;overflow:hidden;border-radius:6px;background:#000;touch-action:pan-y;cursor:crosshair}",
    ".lab .wipe img{display:block;margin:0;max-width:none;width:100%;height:auto;transform-origin:var(--ox,50%) var(--oy,50%);transition:transform .1s}",
    ".lab .wipe.z img{transform:scale(3)}",
    ".lab .wipe img.r{position:absolute;inset:0}",
    ".lab .wipe .line{position:absolute;top:0;bottom:0;width:2px;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.5);pointer-events:none}",
    ".lab .tag{position:absolute;top:.4rem;padding:.1rem .4rem;border-radius:4px;background:rgba(0,0,0,.65);color:#fff;font-size:.75rem;pointer-events:none}",
    ".lab .stat{display:flex;justify-content:space-between;gap:1rem;margin-top:.4rem}",
    ".lab .stat b{font-weight:600}",
    "@media (max-width:520px){.lab .bars button{grid-template-columns:6.5rem 1fr 3.2rem;font-size:.8rem}.lab .pr{grid-template-columns:3rem 3rem 5rem 1fr}.lab .pr canvas{width:3rem;height:3rem}}"
  ].join("\n");
  document.head.appendChild(css);

  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    for (var k in (attrs || {})) {
      if (k === "text") e.textContent = attrs[k];
      else if (k === "html") e.innerHTML = attrs[k];
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  function loadImage(name) {
    return new Promise(function (res, rej) {
      var i = new Image();
      i.onload = function () { res(i); };
      i.onerror = function () { rej(new Error("cannot decode " + name)); };
      i.src = URLS[name];
    });
  }
  function pixels(img) {
    var c = document.createElement("canvas");
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    var x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(img, 0, 0);
    return x.getImageData(0, 0, c.width, c.height);
  }
  function clamp(v) { return v < 0 ? 0 : v > 255 ? 255 : v; }
  function kb(n) { return (n / 1000).toFixed(n < 10000 ? 1 : 0) + " KB"; }
  function luma(d) {
    var w = d.width, h = d.height, o = new Float32Array(w * h);
    for (var i = 0; i < w * h; i++) o[i] = 0.299 * d.data[i * 4] + 0.587 * d.data[i * 4 + 1] + 0.114 * d.data[i * 4 + 2];
    return o;
  }
  function grayCanvas(canvas, arr, w, h) {
    canvas.width = w; canvas.height = h;
    var x = canvas.getContext("2d"), id = x.createImageData(w, h);
    for (var i = 0; i < w * h; i++) { var v = clamp(Math.round(arr[i])); id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; }
    x.putImageData(id, 0, 0);
  }

  /* ---------- Lab 1: intra prediction on 16x16 macroblocks ---------- */
  function predictLab(root) {
    loadImage("crop-photo.png").then(function (img) {
      var d = pixels(img), W = d.width, H = d.height, Y = luma(d), MB = 16;
      var main = el("canvas", { style: "max-width:480px;margin:0 auto" }), panel = el("div");
      var sel = { mx: 2, my: 4 };
      main.width = W; main.height = H;
      var mctx = main.getContext("2d");
      function drawMain() {
        mctx.putImageData(d, 0, 0);
        mctx.lineWidth = 0.5; mctx.strokeStyle = "rgba(255,255,255,.35)";
        for (var x = 0; x <= W; x += MB) { mctx.beginPath(); mctx.moveTo(x, 0); mctx.lineTo(x, H); mctx.stroke(); }
        for (var y = 0; y <= H; y += MB) { mctx.beginPath(); mctx.moveTo(0, y); mctx.lineTo(W, y); mctx.stroke(); }
        var bx = sel.mx * MB, by = sel.my * MB;
        mctx.fillStyle = "rgba(255,200,0,.35)";
        mctx.fillRect(bx, by - 1, MB, 1); mctx.fillRect(bx - 1, by, 1, MB); mctx.fillRect(bx - 1, by - 1, 1, 1);
        mctx.lineWidth = 1; mctx.strokeStyle = "#ffc800";
        mctx.strokeRect(bx + 0.5, by + 0.5, MB - 1, MB - 1);
        mctx.strokeStyle = "#00d0ff"; mctx.strokeRect(bx - 0.5, by - 1.5, MB + 1, 1); mctx.strokeRect(bx - 1.5, by - 0.5, 1, MB + 1);
      }
      function compute() {
        var bx = sel.mx * MB, by = sel.my * MB, A = [], L = [], P = Y[(by - 1) * W + bx - 1];
        for (var i = 0; i < MB; i++) { A.push(Y[(by - 1) * W + bx + i]); L.push(Y[(by + i) * W + bx - 1]); }
        var sa = 0, sl = 0; A.forEach(function (v) { sa += v; }); L.forEach(function (v) { sl += v; });
        var dc = Math.round((sa + sl) / (2 * MB));
        var modes = [
          { n: "Horizontal", f: function (x, y) { return L[y]; } },
          { n: "Vertical", f: function (x, y) { return A[x]; } },
          { n: "DC", f: function () { return dc; } },
          { n: "TrueMotion", f: function (x, y) { return clamp(L[y] + A[x] - P); } }
        ];
        var out = modes.map(function (m) {
          var pred = new Float32Array(MB * MB), res = new Float32Array(MB * MB), s = 0;
          for (var y = 0; y < MB; y++) for (var x = 0; x < MB; x++) {
            var p = Math.round(m.f(x, y)), a = Y[(by + y) * W + bx + x];
            pred[y * MB + x] = p; res[y * MB + x] = a - p; s += Math.abs(a - p);
          }
          return { n: m.n, pred: pred, res: res, sum: s };
        });
        var raw = new Float32Array(MB * MB), rs = 0;
        for (var y = 0; y < MB; y++) for (var x = 0; x < MB; x++) { var a = Y[(by + y) * W + bx + x]; raw[y * MB + x] = a - 128; rs += Math.abs(a - 128); }
        out.unshift({ n: "No prediction", pred: null, res: raw, sum: rs });
        return out;
      }
      function drawPanel() {
        var rows = compute(), max = Math.max.apply(null, rows.map(function (r) { return r.sum; })), best = 1;
        rows.forEach(function (r, i) { if (i > 1 && r.sum < rows[best].sum) best = i; });
        panel.innerHTML = "";
        panel.appendChild(el("div", { class: "pr muted", html: "<span>guess</span><span>left over</span><span></span><span>sum of left over</span>" }));
        rows.forEach(function (r, i) {
          var pc = el("canvas"), rc = el("canvas");
          if (r.pred) grayCanvas(pc, r.pred, MB, MB); else { pc.width = pc.height = 1; pc.getContext("2d").fillStyle = "#808080"; pc.getContext("2d").fillRect(0, 0, 1, 1); }
          var shown = new Float32Array(MB * MB); for (var k = 0; k < shown.length; k++) shown[k] = 128 + r.res[k];
          grayCanvas(rc, shown, MB, MB);
          var row = el("div", { class: "pr" + (i === best ? " best" : "") }, [
            pc, rc, el("span", { class: "nm", text: r.n }),
            el("div", {}, [el("div", { class: "bar", style: "width:" + Math.max(1, Math.round(100 * r.sum / max)) + "%" }), el("span", { class: "mono muted", text: Math.round(r.sum).toLocaleString("en") })])
          ]);
          panel.appendChild(row);
        });
        panel.appendChild(el("div", { class: "cap", text: "Mid-grey in the left-over column means zero. The outlined row is the mode the encoder would pick; the top row is only there for reference." }));
      }
      main.addEventListener("click", function (ev) {
        var r = main.getBoundingClientRect();
        var mx = Math.floor((ev.clientX - r.left) / r.width * W / MB), my = Math.floor((ev.clientY - r.top) / r.height * H / MB);
        sel.mx = Math.max(1, Math.min(W / MB - 1, mx)); sel.my = Math.max(1, Math.min(H / MB - 1, my));
        drawMain(); drawPanel();
      });
      main.style.cursor = "pointer";
      root.appendChild(el("h4", { text: "Predict a block from its neighbours" }));
      root.appendChild(el("div", { class: "cap", text: "Click a 16×16 block. The yellow box is the block, the blue strips are the already-decoded pixels it may copy from." }));
      root.appendChild(main); root.appendChild(panel);
      drawMain(); drawPanel();
    }).catch(function (e) { root.textContent = String(e); });
  }

  /* ---------- Lab 2: JPEG-style 8x8 DCT quantisation ---------- */
  var QT = [16,11,10,16,24,40,51,61, 12,12,14,19,26,58,60,55, 14,13,16,24,40,57,69,56, 14,17,22,29,51,87,80,62,
            18,22,37,56,68,109,103,77, 24,35,55,64,81,104,113,92, 49,64,78,87,103,121,120,101, 72,92,95,98,112,100,103,99];
  var COS = (function () { var c = []; for (var u = 0; u < 8; u++) { c.push([]); for (var x = 0; x < 8; x++) c[u].push((u === 0 ? Math.SQRT1_2 : 1) * 0.5 * Math.cos((2 * x + 1) * u * Math.PI / 16)); } return c; })();
  function dct8(b) { // b: 64 values, returns 64 coefficients
    var t = new Float64Array(64), o = new Float64Array(64);
    for (var y = 0; y < 8; y++) for (var u = 0; u < 8; u++) { var s = 0; for (var x = 0; x < 8; x++) s += b[y * 8 + x] * COS[u][x]; t[y * 8 + u] = s; }
    for (var v = 0; v < 8; v++) for (var u2 = 0; u2 < 8; u2++) { var s2 = 0; for (var y2 = 0; y2 < 8; y2++) s2 += t[y2 * 8 + u2] * COS[v][y2]; o[v * 8 + u2] = s2; }
    return o;
  }
  function idct8(c) {
    var t = new Float64Array(64), o = new Float64Array(64);
    for (var v = 0; v < 8; v++) for (var x = 0; x < 8; x++) { var s = 0; for (var u = 0; u < 8; u++) s += c[v * 8 + u] * COS[u][x]; t[v * 8 + x] = s; }
    for (var x2 = 0; x2 < 8; x2++) for (var y = 0; y < 8; y++) { var s2 = 0; for (var v2 = 0; v2 < 8; v2++) s2 += t[v2 * 8 + x2] * COS[v2][y]; o[y * 8 + x2] = s2; }
    return o;
  }
  function qtable(q) {
    var s = q < 50 ? 5000 / q : 200 - 2 * q;
    return QT.map(function (v) { return Math.max(1, Math.min(255, Math.floor((v * s + 50) / 100))); });
  }
  function quantLab(root) {
    loadImage("crop-photo.png").then(function (img) {
      var d = pixels(img), W = d.width, H = d.height, Y = luma(d);
      var coefs = []; // per block
      var bw = W / 8, bh = H / 8;
      for (var by = 0; by < bh; by++) for (var bx = 0; bx < bw; bx++) {
        var b = new Float64Array(64);
        for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) b[y * 8 + x] = Y[(by * 8 + y) * W + bx * 8 + x] - 128;
        coefs.push(dct8(b));
      }
      var orig = el("canvas"), rec = el("canvas"), grid = el("div", { class: "coef" }), stat = el("div", { class: "stat" });
      var qv = 50, sel = 4 * (W / 8) + 6;
      var slider = el("input", { type: "range", min: 2, max: 95, value: qv, "aria-label": "JPEG quality" });
      var qlab = el("b", { text: "50" });
      grayCanvas(orig, Y, W, H);
      function render() {
        var T = qtable(qv), out = new Float32Array(W * H), nz = 0, total = coefs.length * 64, selQ = null;
        coefs.forEach(function (c, i) {
          var qc = new Float64Array(64), dq = new Float64Array(64);
          for (var k = 0; k < 64; k++) { qc[k] = Math.round(c[k] / T[k]); dq[k] = qc[k] * T[k]; if (qc[k] !== 0) nz++; }
          if (i === sel) selQ = qc;
          var px = idct8(dq), bx2 = i % bw, by2 = Math.floor(i / bw);
          for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) out[(by2 * 8 + y) * W + bx2 * 8 + x] = px[y * 8 + x] + 128;
        });
        grayCanvas(rec, out, W, H);
        var rx = rec.getContext("2d"); rx.strokeStyle = "#ffc800"; rx.lineWidth = 1;
        rx.strokeRect((sel % bw) * 8 + 0.5, Math.floor(sel / bw) * 8 + 0.5, 7, 7);
        qlab.textContent = String(qv);
        stat.innerHTML = "";
        stat.appendChild(el("span", { html: "coefficients still non-zero: <b>" + (100 * nz / total).toFixed(1) + "%</b>" }));
        grid.innerHTML = "";
        for (var k2 = 0; k2 < 64; k2++) grid.appendChild(el("span", { class: selQ[k2] === 0 ? "z" : "", text: String(selQ[k2]) }));
      }
      slider.addEventListener("input", function () { qv = +slider.value; render(); });
      rec.style.cursor = "pointer";
      rec.addEventListener("click", function (ev) {
        var r = rec.getBoundingClientRect();
        var bx = Math.floor((ev.clientX - r.left) / r.width * bw), by = Math.floor((ev.clientY - r.top) / r.height * bh);
        sel = Math.max(0, Math.min(bh - 1, by)) * bw + Math.max(0, Math.min(bw - 1, bx)); render();
      });
      root.appendChild(el("h4", { text: "What JPEG throws away" }));
      root.appendChild(el("div", { class: "row" }, [el("span", { text: "quality" }), slider, qlab]));
      root.appendChild(el("div", { class: "two" }, [el("div", {}, [orig, el("div", { class: "cap", text: "original (luma only)" })]), el("div", {}, [rec, el("div", { class: "cap", text: "after quantising each 8×8 block" })])]));
      root.appendChild(stat);
      root.appendChild(el("div", { class: "cap", text: "Click a block on the right to see its 64 quantised DCT coefficients (top-left is the average brightness, bottom-right is the finest detail):" }));
      root.appendChild(grid);
      render();
    }).catch(function (e) { root.textContent = String(e); });
  }

  /* ---------- Lab 3: lossless transforms and entropy ---------- */
  function entropy(arrs) { // order-0 Shannon entropy, bits per sample, over concatenated byte arrays
    var h = new Uint32Array(256), n = 0;
    arrs.forEach(function (a) { for (var i = 0; i < a.length; i++) { h[a[i] & 255]++; } n += a.length; });
    var e = 0; for (var k = 0; k < 256; k++) if (h[k]) { var p = h[k] / n; e -= p * Math.log2(p); }
    return e;
  }
  function paeth(a, b, c) { var p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
  function losslessLab(root) {
    var srcs = { photo: "crop-photo.png", chart: "crop-chart.png" }, cache = {}, cur = "photo", pick = 3;
    var resCanvas = el("canvas"), srcCanvas = el("canvas"), bars = el("div", { class: "bars" }), note = el("div", { class: "cap" });
    var seg = el("div", { class: "row" });
    function get(k) { return cache[k] ? Promise.resolve(cache[k]) : loadImage(srcs[k]).then(function (i) { return (cache[k] = pixels(i)); }); }
    function chans(d) { var n = d.width * d.height, c = [new Uint8Array(n), new Uint8Array(n), new Uint8Array(n)]; for (var i = 0; i < n; i++) for (var k = 0; k < 3; k++) c[k][i] = d.data[i * 4 + k]; return c; }
    function subGreen(c) { var n = c[0].length, o = [new Uint8Array(n), c[1], new Uint8Array(n)]; for (var i = 0; i < n; i++) { o[0][i] = (c[0][i] - c[1][i]) & 255; o[2][i] = (c[2][i] - c[1][i]) & 255; } return o; }
    function pngFilters(c, W, H) { // best of 5 per row by sum of |signed residual|, like libpng's heuristic
      var out = [new Uint8Array(W * H), new Uint8Array(W * H), new Uint8Array(W * H)], used = [0, 0, 0, 0, 0];
      for (var y = 0; y < H; y++) {
        var best = 0, bs = Infinity, cand = [];
        for (var f = 0; f < 5; f++) {
          var s = 0, rr = [new Uint8Array(W), new Uint8Array(W), new Uint8Array(W)];
          for (var k = 0; k < 3; k++) for (var x = 0; x < W; x++) {
            var a = x ? c[k][y * W + x - 1] : 0, b = y ? c[k][(y - 1) * W + x] : 0, cc = x && y ? c[k][(y - 1) * W + x - 1] : 0, v = c[k][y * W + x], p;
            p = f === 0 ? 0 : f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : paeth(a, b, cc);
            var r = (v - p) & 255; rr[k][x] = r; s += r > 127 ? 256 - r : r;
          }
          cand.push(rr); if (s < bs) { bs = s; best = f; }
        }
        used[best]++;
        for (var k2 = 0; k2 < 3; k2++) out[k2].set(cand[best][k2], y * W);
      }
      return { out: out, used: used };
    }
    function avg2(a, b) { return (a + b) >> 1; }
    function webpPred(c, W, H) { // 14 predictors, best per 16x16 tile
      var TS = 16, n = W * H, out = [new Uint8Array(n), new Uint8Array(n), new Uint8Array(n)], hist = new Array(14).fill(0);
      function nb(k, x, y) {
        var L = c[k][y * W + x - 1], T = c[k][(y - 1) * W + x], TL = c[k][(y - 1) * W + x - 1], TR = x === W - 1 ? c[k][y * W] : c[k][(y - 1) * W + x + 1];
        return [L, T, TL, TR];
      }
      function predict(m, x, y) { // returns [r,g,b] predictions for interior pixel
        var r = [], q = [nb(0, x, y), nb(1, x, y), nb(2, x, y)];
        var sel = 0;
        if (m === 11) { var pl = 0, pt = 0; for (var k = 0; k < 3; k++) { var p = q[k][0] + q[k][1] - q[k][2]; pl += Math.abs(p - q[k][0]); pt += Math.abs(p - q[k][1]); } sel = pl < pt ? 0 : 1; }
        for (var k2 = 0; k2 < 3; k2++) {
          var L = q[k2][0], T = q[k2][1], TL = q[k2][2], TR = q[k2][3], v;
          switch (m) {
            case 0: v = 0; break; case 1: v = L; break; case 2: v = T; break; case 3: v = TR; break; case 4: v = TL; break;
            case 5: v = avg2(avg2(L, TR), T); break; case 6: v = avg2(L, TL); break; case 7: v = avg2(L, T); break;
            case 8: v = avg2(TL, T); break; case 9: v = avg2(T, TR); break; case 10: v = avg2(avg2(L, TL), avg2(T, TR)); break;
            case 11: v = sel === 0 ? L : T; break; case 12: v = clamp(L + T - TL); break;
            default: var a = avg2(L, T); v = clamp(a + Math.trunc((a - TL) / 2));
          }
          r.push(v);
        }
        return r;
      }
      for (var ty = 0; ty < H; ty += TS) for (var tx = 0; tx < W; tx += TS) {
        var bestM = 0, bestS = Infinity;
        for (var m = 0; m < 14; m++) {
          var s = 0;
          for (var y = ty; y < Math.min(H, ty + TS); y++) for (var x = tx; x < Math.min(W, tx + TS); x++) {
            if (!x || !y) continue;
            var p = predict(m, x, y);
            for (var k = 0; k < 3; k++) { var r = (c[k][y * W + x] - p[k]) & 255; s += r > 127 ? 256 - r : r; }
          }
          if (s < bestS) { bestS = s; bestM = m; }
        }
        hist[bestM]++;
        for (var y2 = ty; y2 < Math.min(H, ty + TS); y2++) for (var x2 = tx; x2 < Math.min(W, tx + TS); x2++) {
          for (var k3 = 0; k3 < 3; k3++) {
            var v;
            if (!x2 && !y2) v = 0; else if (!y2) v = c[k3][y2 * W + x2 - 1]; else if (!x2) v = c[k3][(y2 - 1) * W + x2];
            else v = predict(bestM, x2, y2)[k3];
            out[k3][y2 * W + x2] = (c[k3][y2 * W + x2] - v) & 255;
          }
        }
      }
      return { out: out, hist: hist };
    }
    function show(canvas, ch, W, H, centered) {
      canvas.width = W; canvas.height = H;
      var x = canvas.getContext("2d"), id = x.createImageData(W, H);
      for (var i = 0; i < W * H; i++) for (var k = 0; k < 3; k++) { var v = ch[k][i]; id.data[i * 4 + k] = centered ? ((v + 128) & 255) : v; id.data[i * 4 + 3] = 255; }
      x.putImageData(id, 0, 0);
    }
    function run() {
      get(cur).then(function (d) {
        var W = d.width, H = d.height, c = chans(d), g = subGreen(c);
        var pf = pngFilters(c, W, H), wp = webpPred(c, W, H), wg = webpPred(g, W, H);
        var opts = [
          { n: "Raw pixels", e: entropy(c), ch: c, raw: true, note: "" },
          { n: "PNG filters", e: entropy(pf.out), ch: pf.out, note: "Best of five filters per row: none " + pf.used[0] + ", sub " + pf.used[1] + ", up " + pf.used[2] + ", average " + pf.used[3] + ", paeth " + pf.used[4] + " rows." },
          { n: "WebP predictors", e: entropy(wp.out), ch: wp.out, note: "Best of 14 predictors per 16×16 tile. Tiles per mode: " + wp.hist.map(function (n, i) { return n ? i + "×" + n : ""; }).filter(Boolean).join(", ") + "." },
          { n: "+ subtract green", e: entropy(wg.out), ch: wg.out, note: "Red and blue are stored as the difference from green first, then predicted. Tiles per mode: " + wp.hist.map(function (n, i) { return wg.hist[i] ? i + "×" + wg.hist[i] : ""; }).filter(Boolean).join(", ") + "." }
        ];
        var max = opts[0].e;
        bars.innerHTML = "";
        opts.forEach(function (o, i) {
          bars.appendChild(el("button", { "aria-pressed": String(i === pick), onclick: function () { pick = i; run(); } }, [
            el("span", { text: o.n }), el("div", { class: "b", style: "width:" + Math.max(1, Math.round(100 * o.e / max)) + "%" }), el("span", { class: "mono", text: o.e.toFixed(2) })
          ]));
        });
        show(srcCanvas, c, W, H, false);
        show(resCanvas, opts[pick].ch, W, H, !opts[pick].raw);
        note.textContent = opts[pick].note;
      });
    }
    function setSrc(k) { cur = k; Array.prototype.forEach.call(seg.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", String(b.dataset.k === k)); }); run(); }
    ["photo", "chart"].forEach(function (k) { seg.appendChild(el("button", { "data-k": k, "aria-pressed": String(k === cur), text: k === "photo" ? "Photo crop" : "Chart crop", onclick: function () { setSrc(k); } })); });
    root.appendChild(el("h4", { text: "Make the pixels boring before compressing" }));
    root.appendChild(seg);
    root.appendChild(el("div", { class: "two" }, [el("div", {}, [srcCanvas, el("div", { class: "cap", text: "source" })]), el("div", {}, [resCanvas, el("div", { class: "cap", text: "what is left to compress (grey = zero)" })])]));
    root.appendChild(el("div", { class: "cap", text: "Bits per byte needed by the left-over values, shortest bar is best. Click a bar to see its result." }));
    root.appendChild(bars); root.appendChild(note);
    run();
  }

  /* ---------- Lab 4: real files, side by side ---------- */
  function compareLab(root) {
    var st = { img: "photo", tgt: null, a: "jpeg", b: "webp", zoom: false };
    var wipe = el("div", { class: "wipe" }), imgA = el("img", { alt: "left side", draggable: "false" }), imgB = el("img", { class: "r", alt: "right side", draggable: "false" });
    var line = el("div", { class: "line" }), tagA = el("span", { class: "tag", style: "left:.4rem" }), tagB = el("span", { class: "tag", style: "right:.4rem" });
    var slider = el("input", { type: "range", min: 0, max: 100, value: 50, "aria-label": "Wipe position" });
    var selA = el("select", { "aria-label": "Left image" }), selB = el("select", { "aria-label": "Right image" });
    var segImg = el("div", { class: "row" }), segTgt = el("div", { class: "row" }), info = el("div", { class: "stat" }), msg = el("div", { class: "cap" });
    var zoomBtn = el("button", { "aria-pressed": "false", text: "Zoom 3×" });
    wipe.appendChild(imgA); wipe.appendChild(imgB); wipe.appendChild(line); wipe.appendChild(tagA); wipe.appendChild(tagB);
    function items() { return MAN[st.img].filter(function (x) { return x.target === 0 || x.target === st.tgt; }); }
    function find(fmt) { return items().filter(function (x) { return x.fmt === fmt; })[0]; }
    function pos() { var p = slider.value; imgB.style.clipPath = "inset(0 0 0 " + p + "%)"; line.style.left = "calc(" + p + "% - 1px)"; }
    function fill(sel, cur) {
      sel.innerHTML = "";
      items().forEach(function (x) { sel.appendChild(el("option", { value: x.fmt, text: x.label + " · " + kb(x.bytes) })); });
      sel.value = cur;
    }
    function draw() {
      var a = find(st.a), b = find(st.b);
      msg.textContent = "";
      [[imgA, a], [imgB, b]].forEach(function (p) { p[0].onerror = function () { msg.textContent = "Your browser could not decode " + p[1].label + ", so that side is blank."; }; p[0].src = URLS[p[1].file]; });
      tagA.textContent = a.label; tagB.textContent = b.label;
      function s(x) { return x.ssim === 1 ? "identical pixels" : "SSIM " + x.ssim.toFixed(3); }
      info.innerHTML = "";
      info.appendChild(el("span", { html: "<b>" + a.label + "</b> " + kb(a.bytes) + " · " + s(a) }));
      info.appendChild(el("span", { html: "<b>" + b.label + "</b> " + kb(b.bytes) + " · " + s(b) }));
    }
    function rebuild() {
      var tg = MAN[st.img].map(function (x) { return x.target; }).filter(function (v, i, a) { return v && a.indexOf(v) === i; });
      if (!st.tgt || tg.indexOf(st.tgt) < 0) st.tgt = tg[1];
      segTgt.innerHTML = ""; segTgt.appendChild(el("span", { class: "muted", text: "lossy size" }));
      tg.forEach(function (t) { segTgt.appendChild(el("button", { "aria-pressed": String(t === st.tgt), text: "≈" + t + " KB", onclick: function () { st.tgt = t; rebuild(); } })); });
      fill(selA, st.a); fill(selB, st.b); draw();
    }
    ["photo", "chart"].forEach(function (k) { segImg.appendChild(el("button", { "data-k": k, "aria-pressed": String(k === st.img), text: k === "photo" ? "Photo" : "Chart", onclick: function () {
      st.img = k; Array.prototype.forEach.call(segImg.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", String(b.dataset.k === k)); }); rebuild(); } })); });
    selA.addEventListener("change", function () { st.a = selA.value; draw(); });
    selB.addEventListener("change", function () { st.b = selB.value; draw(); });
    slider.addEventListener("input", pos);
    zoomBtn.addEventListener("click", function () { st.zoom = !st.zoom; wipe.classList.toggle("z", st.zoom); zoomBtn.setAttribute("aria-pressed", String(st.zoom)); });
    wipe.addEventListener("pointermove", function (ev) {
      var r = wipe.getBoundingClientRect(), ox = (ev.clientX - r.left) / r.width * 100, oy = (ev.clientY - r.top) / r.height * 100;
      wipe.style.setProperty("--ox", ox + "%"); wipe.style.setProperty("--oy", oy + "%");
      if (ev.buttons) { slider.value = Math.max(0, Math.min(100, ox)); pos(); }
    });
    wipe.addEventListener("pointerdown", function (ev) { var r = wipe.getBoundingClientRect(); slider.value = Math.max(0, Math.min(100, (ev.clientX - r.left) / r.width * 100)); pos(); });
    root.appendChild(el("h4", { text: "Same picture, same bytes, different format" }));
    root.appendChild(segImg); root.appendChild(segTgt);
    root.appendChild(el("div", { class: "row" }, [selA, el("span", { class: "muted", text: "vs" }), selB, zoomBtn]));
    root.appendChild(wipe);
    root.appendChild(el("div", { class: "row" }, [el("span", { class: "muted", text: "left" }), slider, el("span", { class: "muted", text: "right" })]));
    root.appendChild(info); root.appendChild(msg);
    rebuild(); pos();
  }

  var labs = { predict: predictLab, quant: quantLab, lossless: losslessLab, compare: compareLab };
  Array.prototype.forEach.call(document.querySelectorAll(".lab[data-lab]"), function (r) {
    var f = labs[r.getAttribute("data-lab")];
    if (!f) return;
    r.innerHTML = "";
    // run each lab once it scrolls near the viewport, so a heavy one does not delay the page
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); f(r); } }); }, { rootMargin: "400px" });
      io.observe(r);
    } else f(r);
  });
})();
