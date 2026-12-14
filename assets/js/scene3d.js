/* ==========================================================================
   3D BACKGROUND ANIMATIONS, MOVING 3D TEXTS & SCROLL PARALLAX
   ========================================================================== */
(function () {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var scrollProgressEl = document.getElementById("scrollProgress");
  var canvas = document.getElementById("bgPrism3d");

  var state = {
    scrollProgress: 0,
    targetScroll: 0,
    mouseX: 0,
    mouseY: 0,
    targetMouseX: 0,
    targetMouseY: 0
  };

  function updateScrollState() {
    var doc = document.documentElement;
    var maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    state.targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));

    if (scrollProgressEl) {
      scrollProgressEl.style.width = (state.targetScroll * 100).toFixed(1) + "%";
    }

    if (reducedMotion) return;

    var vh = Math.max(1, window.innerHeight);
    var items = document.querySelectorAll(".scroll-3d-item.is-visible");
    items.forEach(function (el) {
      if (el.closest("[hidden]")) return;
      var rect = el.getBoundingClientRect();
      var centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
      var clamped = Math.max(-1, Math.min(1, centerOffset));
      el.style.setProperty("--scroll-rx", (-clamped * 5).toFixed(2) + "deg");
      el.style.setProperty("--scroll-ty", (clamped * 10).toFixed(1) + "px");
    });
  }

  function refreshScroll3D() {
    var items = document.querySelectorAll(".scroll-3d-item");
    if (reducedMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -15px 0px" });

    items.forEach(function (el) {
      if (el.closest("[hidden]")) {
        el.classList.remove("is-visible");
        return;
      }
      el.classList.remove("is-visible");
      obs.observe(el);
    });

    requestAnimationFrame(updateScrollState);
  }

  window.refreshScroll3D = refreshScroll3D;

  function initCardTilt() {
    if (reducedMotion) return;

    document.addEventListener("pointermove", function (e) {
      state.targetMouseX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      state.targetMouseY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;

      var card = e.target.closest(".card-3d");
      if (!card) return;
      var rect = card.getBoundingClientRect();
      var px = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      var py = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      card.style.setProperty("--rx", (-py * 7).toFixed(2) + "deg");
      card.style.setProperty("--ry", (px * 8).toFixed(2) + "deg");
      card.style.setProperty("--tz", "16px");
      card.style.setProperty("--mx", (((px + 0.5) * 100)).toFixed(1) + "%");
      card.style.setProperty("--my", (((py + 0.5) * 100)).toFixed(1) + "%");
    }, { passive: true });

    document.addEventListener("pointerout", function (e) {
      var card = e.target.closest(".card-3d");
      if (!card) return;
      if (!card.contains(e.relatedTarget)) {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--tz", "0px");
      }
    });
  }

  function createIcosahedron() {
    var phi = (1 + Math.sqrt(5)) / 2;
    var raw = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
    ];
    var verts = raw.map(function (v) {
      var len = Math.hypot(v[0], v[1], v[2]);
      return [v[0] / len, v[1] / len, v[2] / len];
    });
    var edges = [];
    for (var i = 0; i < verts.length; i++) {
      for (var j = i + 1; j < verts.length; j++) {
        var d = Math.hypot(
          verts[i][0] - verts[j][0],
          verts[i][1] - verts[j][1],
          verts[i][2] - verts[j][2]
        );
        if (d < 1.15) edges.push([i, j]);
      }
    }
    return { verts: verts, edges: edges };
  }

  function startPrism3D() {
    if (!canvas || reducedMotion) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var ico = createIcosahedron();
    var octVerts = [
      [1, 0, 0], [-1, 0, 0],
      [0, 1.1, 0], [0, -1.1, 0],
      [0, 0, 1], [0, 0, -1]
    ];
    var octEdges = [
      [0, 2], [0, 3], [0, 4], [0, 5],
      [1, 2], [1, 3], [1, 4], [1, 5],
      [2, 4], [4, 3], [3, 5], [5, 2]
    ];

    // 3D orbiting background keywords
    var words3D = [
      { text: "MUN", r: 1.75, yOff: -0.55, speed: 0.38, phase: 0.0, accent: true },
      { text: "DELEGATE AFFAIRS", r: 1.85, yOff: 0.45, speed: 0.31, phase: 1.4, accent: false },
      { text: "2026", r: 1.65, yOff: -0.15, speed: 0.44, phase: 2.7, accent: true },
      { text: "COORDINATION", r: 1.9, yOff: 0.65, speed: 0.28, phase: 4.1, accent: false },
      { text: "GN", r: 1.55, yOff: -0.75, speed: 0.48, phase: 5.2, accent: true }
    ];

    // Floating 3D depth particles
    var particles = [];
    for (var i = 0; i < 20; i++) {
      var a = (i / 20) * Math.PI * 2;
      particles.push([
        Math.cos(a) * (1.35 + (i % 3) * 0.35),
        ((i % 5) - 2) * 0.45,
        Math.sin(a) * (1.35 + (i % 3) * 0.35)
      ]);
    }

    var width = 0, height = 0;
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    function rotate(p, rx, ry, rz) {
      var x = p[0], y = p[1], z = p[2];
      var cx = Math.cos(rx), sx = Math.sin(rx);
      var y1 = y * cx - z * sx, z1 = y * sx + z * cx;
      var cy = Math.cos(ry), sy = Math.sin(ry);
      var x2 = x * cy + z1 * sy, z2 = -x * sy + z1 * cy;
      var cz = Math.cos(rz), sz = Math.sin(rz);
      return [x2 * cz - y1 * sz, x2 * sz + y1 * cz, z2];
    }

    var t = 0;
    function frame() {
      t += 0.007;
      state.scrollProgress += (state.targetScroll - state.scrollProgress) * 0.08;
      state.mouseX += (state.targetMouseX - state.mouseX) * 0.06;
      state.mouseY += (state.targetMouseY - state.mouseY) * 0.06;

      ctx.clearRect(0, 0, width, height);

      var dark = document.documentElement.getAttribute("data-theme") === "dark";
      var lineCol = dark ? "rgba(244, 242, 237, 0.16)" : "rgba(11, 11, 11, 0.12)";
      var accentCol = "rgba(228, 37, 27, 0.42)";

      var sp = state.scrollProgress;
      var cx = width * (0.82 - sp * 0.18) + state.mouseX * 22;
      var cy = height * (0.34 + Math.sin(sp * Math.PI) * 0.22) + state.mouseY * 18;
      var scale = Math.min(width, height) * (0.21 + Math.sin(sp * Math.PI) * 0.03);
      var fov = 4.2;

      var rx = sp * Math.PI * 2.2 + t * 0.42 + state.mouseY * 0.35;
      var ry = sp * Math.PI * 3.0 + t * 0.62 + state.mouseX * 0.45;
      var rz = sp * Math.PI * 0.9 + t * 0.18;

      // Outer Icosahedron
      var icoProj = ico.verts.map(function (v) {
        var r = rotate(v, rx, ry, rz);
        var p = fov / Math.max(0.85, fov + r[2]);
        return { x: cx + r[0] * scale * p, y: cy + r[1] * scale * p };
      });

      ctx.lineWidth = 1.15;
      ico.edges.forEach(function (edge, idx) {
        ctx.beginPath();
        ctx.moveTo(icoProj[edge[0]].x, icoProj[edge[0]].y);
        ctx.lineTo(icoProj[edge[1]].x, icoProj[edge[1]].y);
        ctx.strokeStyle = idx % 5 === 0 ? accentCol : lineCol;
        ctx.stroke();
      });

      // Inner counter-rotating Octahedron
      var pulse = 0.56 + Math.sin(t * 2) * 0.05;
      var octProj = octVerts.map(function (v) {
        var r = rotate([v[0] * pulse, v[1] * pulse, v[2] * pulse], -rx * 1.3, -ry * 1.1, rz);
        var p = fov / Math.max(0.85, fov + r[2]);
        return { x: cx + r[0] * scale * p, y: cy + r[1] * scale * p };
      });

      ctx.lineWidth = 1.35;
      ctx.strokeStyle = accentCol;
      octEdges.forEach(function (edge) {
        ctx.beginPath();
        ctx.moveTo(octProj[edge[0]].x, octProj[edge[0]].y);
        ctx.lineTo(octProj[edge[1]].x, octProj[edge[1]].y);
        ctx.stroke();
      });

      // Dual tilted 3D orbital rings
      [0.85, -0.55].forEach(function (tiltAngle, ringIdx) {
        ctx.beginPath();
        var rad = 1.35 + ringIdx * 0.22;
        for (var k = 0; k <= 56; k++) {
          var a = (k / 56) * Math.PI * 2;
          var rp = rotate([Math.cos(a) * rad, Math.sin(a) * rad, 0], rx * 0.6 + tiltAngle, ry * 0.5, rz);
          var pr = fov / Math.max(0.85, fov + rp[2]);
          var px = cx + rp[0] * scale * pr;
          var py = cy + rp[1] * scale * pr;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = ringIdx === 0 ? lineCol : "rgba(228, 37, 27, 0.22)";
        ctx.lineWidth = 0.95;
        ctx.stroke();
      });

      // Orbiting 3D particles
      particles.forEach(function (pt, idx) {
        var r = rotate(pt, rx * 0.5, ry * 0.7, rz * 0.4);
        var pr = fov / Math.max(0.85, fov + r[2]);
        var px = cx + r[0] * scale * pr;
        var py = cy + r[1] * scale * pr;
        ctx.beginPath();
        ctx.arc(px, py, idx % 4 === 0 ? 2.4 : 1.4, 0, Math.PI * 2);
        ctx.fillStyle = idx % 4 === 0 ? accentCol : lineCol;
        ctx.fill();
      });

      // Moving 3D Background Texts orbiting in depth
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      words3D.forEach(function (w) {
        var ang = t * w.speed + w.phase + sp * Math.PI * 1.4;
        var pt3 = [
          Math.cos(ang) * w.r,
          w.yOff + Math.sin(t * 0.9 + w.phase) * 0.16,
          Math.sin(ang) * w.r
        ];
        var r = rotate(pt3, 0.22 + state.mouseY * 0.18, state.mouseX * 0.22, 0);
        var pr = fov / Math.max(0.85, fov + r[2]);
        var px = cx + r[0] * scale * pr;
        var py = cy + r[1] * scale * pr;

        // Depth-based size & opacity
        var depthNorm = Math.max(0, Math.min(1, (1.8 - r[2]) / 3.4));
        var fontSize = Math.round(10 + depthNorm * 9);
        var alpha = (0.10 + depthNorm * 0.24).toFixed(2);
        ctx.font = "800 " + fontSize + "px Archivo, Helvetica, Arial, sans-serif";
        ctx.fillStyle = w.accent
          ? "rgba(228, 37, 27, " + alpha + ")"
          : (dark ? "rgba(244, 242, 237, " + alpha + ")" : "rgba(11, 11, 11, " + alpha + ")");
        ctx.fillText(w.text, px, py);
      });

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  window.addEventListener("scroll", updateScrollState, { passive: true });
  window.addEventListener("resize", updateScrollState);

  initCardTilt();
  refreshScroll3D();
  startPrism3D();
})();
