/* ==========================================================================
   3D SCROLL ENGINE & INTERACTIVE DEPTH PERSPECTIVE
   ========================================================================== */
(function () {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canvas = document.getElementById("stage3d");
  var depthFill = document.getElementById("depthFill");

  // Shared scroll & pointer state
  var state = {
    scrollProgress: 0,
    targetScroll: 0,
    mouseX: 0,
    mouseY: 0,
    targetMouseX: 0,
    targetMouseY: 0,
    width: window.innerWidth,
    height: window.innerHeight
  };

  function updateScrollTarget() {
    var doc = document.documentElement;
    var maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    state.targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    if (depthFill) {
      depthFill.style.height = (state.targetScroll * 100).toFixed(1) + "%";
    }
  }

  window.addEventListener("scroll", updateScrollTarget, { passive: true });
  window.addEventListener("pointermove", function (e) {
    state.targetMouseX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    state.targetMouseY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  }, { passive: true });

  // Interactive 3D Tilt on .card-3d elements
  function initCardTilt() {
    if (reducedMotion) return;
    document.addEventListener("pointermove", function (e) {
      var card = e.target.closest(".card-3d");
      if (!card) return;
      var rect = card.getBoundingClientRect();
      var px = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      var py = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      card.style.setProperty("--rx", (-py * 8).toFixed(2) + "deg");
      card.style.setProperty("--ry", (px * 10).toFixed(2) + "deg");
      card.style.setProperty("--tz", "12px");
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

  // Scroll-triggered 3D section reveals & chapter indicator
  function initScrollObservers() {
    var revealEls = document.querySelectorAll(".chapter-head, .movement-grid, .project-card, .full-web-wrap, .skills-bottom-grid, .cv-stage");
    revealEls.forEach(function (el) {
      el.classList.add("scroll-reveal");
    });

    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach(function (el) { el.classList.add("in-view"); });
      return;
    }

    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });

    revealEls.forEach(function (el) { revealObs.observe(el); });

    // Chapter active dot sync
    var dots = document.querySelectorAll(".depth-dots a");
    var chapters = document.querySelectorAll("[data-chapter]");
    var chapterObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id === "hero" ? "top" : entry.target.id;
        dots.forEach(function (d) {
          d.classList.toggle("active", d.dataset.sec === id);
        });
      });
    }, { rootMargin: "-40% 0px -45% 0px" });

    chapters.forEach(function (sec) { chapterObs.observe(sec); });
  }

  // Build 3D Icosahedron + Orbital Rings geometry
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

  function createOctahedron() {
    var verts = [
      [1, 0, 0], [-1, 0, 0],
      [0, 1, 0], [0, -1, 0],
      [0, 0, 1], [0, 0, -1]
    ];
    var edges = [
      [0, 2], [0, 3], [0, 4], [0, 5],
      [1, 2], [1, 3], [1, 4], [1, 5],
      [2, 4], [4, 3], [3, 5], [5, 2]
    ];
    return { verts: verts, edges: edges };
  }

  function rotatePoint(p, rx, ry, rz) {
    var x = p[0], y = p[1], z = p[2];
    // X rotation
    var cosX = Math.cos(rx), sinX = Math.sin(rx);
    var y1 = y * cosX - z * sinX;
    var z1 = y * sinX + z * cosX;
    // Y rotation
    var cosY = Math.cos(ry), sinY = Math.sin(ry);
    var x2 = x * cosY + z1 * sinY;
    var z2 = -x * sinY + z1 * cosY;
    // Z rotation
    var cosZ = Math.cos(rz), sinZ = Math.sin(rz);
    var x3 = x2 * cosZ - y1 * sinZ;
    var y3 = x2 * sinZ + y1 * cosZ;
    return [x3, y3, z2];
  }

  function startCanvas3D() {
    if (!canvas || reducedMotion) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var ico = createIcosahedron();
    var oct = createOctahedron();

    // Floating depth nodes
    var particles = [];
    for (var i = 0; i < 24; i++) {
      var a = (i / 24) * Math.PI * 2;
      var rad = 1.45 + (i % 3) * 0.35;
      particles.push([
        Math.cos(a) * rad,
        ((i % 7) - 3) * 0.38,
        Math.sin(a) * rad
      ]);
    }

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.width = window.innerWidth;
      state.height = window.innerHeight;
      canvas.width = Math.floor(state.width * dpr);
      canvas.height = Math.floor(state.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    var time = 0;
    function render() {
      time += 0.006;
      state.scrollProgress += (state.targetScroll - state.scrollProgress) * 0.08;
      state.mouseX += (state.targetMouseX - state.mouseX) * 0.06;
      state.mouseY += (state.targetMouseY - state.mouseY) * 0.06;

      var w = state.width;
      var h = state.height;
      ctx.clearRect(0, 0, w, h);

      var sp = state.scrollProgress;
      var isDarkTheme = document.documentElement.getAttribute("data-theme") === "dark";
      // Detect if viewport center is currently over a dark-band section
      var centerEl = document.elementFromPoint(w * 0.5, h * 0.5);
      var inDarkBand = isDarkTheme || (centerEl && !!centerEl.closest(".dark-band"));

      var wireColor = inDarkBand ? "rgba(244, 242, 237, 0.14)" : "rgba(11, 11, 11, 0.10)";
      var ringColor = inDarkBand ? "rgba(244, 242, 237, 0.18)" : "rgba(11, 11, 11, 0.13)";
      var accentColor = "rgba(228, 37, 27, 0.42)";

      // Scroll-driven 3D camera shift & geometry expansion
      var centerX = w * (0.76 - sp * 0.48) + state.mouseX * 26;
      var centerY = h * (0.48 + Math.sin(sp * Math.PI * 2) * 0.08) + state.mouseY * 20;
      var scale = Math.min(w, h) * (0.28 + Math.sin(sp * Math.PI) * 0.07);
      var fov = 4.2;

      var rx = sp * Math.PI * 2.5 + time * 0.35 + state.mouseY * 0.35;
      var ry = sp * Math.PI * 3.8 + time * 0.5 + state.mouseX * 0.45;
      var rz = sp * Math.PI * 1.2;

      // Explode factor peaks mid-scroll
      var expand = 1 + Math.sin(sp * Math.PI * 3) * 0.14;

      function project(pt) {
        var r = rotatePoint([pt[0] * expand, pt[1] * expand, pt[2] * expand], rx, ry, rz);
        var zDepth = fov + r[2];
        var perspective = fov / Math.max(0.8, zDepth);
        return {
          x: centerX + r[0] * scale * perspective,
          y: centerY + r[1] * scale * perspective,
          z: r[2],
          p: perspective
        };
      }

      // Draw outer Icosahedron
      var pVerts = ico.verts.map(project);
      ctx.lineWidth = 1.25;
      ico.edges.forEach(function (edge, idx) {
        var a = pVerts[edge[0]];
        var b = pVerts[edge[1]];
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = idx % 6 === 0 ? accentColor : wireColor;
        ctx.stroke();
      });

      // Draw inner counter-rotating Octahedron
      var octVerts = oct.verts.map(function (pt) {
        var r = rotatePoint([pt[0] * 0.54, pt[1] * 0.54, pt[2] * 0.54], -rx * 1.3, -ry * 1.1, rz);
        var zDepth = fov + r[2];
        var perspective = fov / Math.max(0.8, zDepth);
        return {
          x: centerX + r[0] * scale * perspective,
          y: centerY + r[1] * scale * perspective
        };
      });

      ctx.lineWidth = 1.4;
      ctx.strokeStyle = accentColor;
      oct.edges.forEach(function (edge) {
        var a = octVerts[edge[0]];
        var b = octVerts[edge[1]];
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      });

      // Draw orbital ring tilted by scroll
      ctx.beginPath();
      for (var k = 0; k <= 64; k++) {
        var ang = (k / 64) * Math.PI * 2;
        var ringPt = rotatePoint(
          [Math.cos(ang) * 1.35, Math.sin(ang) * 1.35, 0],
          rx * 0.6 + 0.8,
          ry * 0.4,
          rz
        );
        var pr = fov / Math.max(0.8, fov + ringPt[2]);
        var px = centerX + ringPt[0] * scale * pr;
        var py = centerY + ringPt[1] * scale * pr;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Draw orbiting 3D vertices
      particles.forEach(function (pt, idx) {
        var r = rotatePoint(pt, rx * 0.45, ry * 0.65, rz * 0.5);
        var pr = fov / Math.max(0.8, fov + r[2]);
        var px = centerX + r[0] * scale * pr;
        var py = centerY + r[1] * scale * pr;
        ctx.beginPath();
        ctx.arc(px, py, idx % 4 === 0 ? 2.6 : 1.6, 0, Math.PI * 2);
        ctx.fillStyle = idx % 4 === 0 ? accentColor : ringColor;
        ctx.fill();
      });

      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
  }

  updateScrollTarget();
  initCardTilt();
  initScrollObservers();
  startCanvas3D();
})();
