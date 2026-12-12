/* ==========================================================================
   INTERACTIVE PORTFOLIO & MINIMALIST CV CONTROLLER
   ========================================================================== */
(function () {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var D = window.PORTFOLIO_DATA;
  if (!D) return;

  var STORAGE_CONTACTS = "pf-navya-contacts-v2";
  var STORAGE_THEME = "pf-navya-theme-v1";

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(str) {
    return String(str == null ? "" : str).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  // --------------------------------------------------------------------------
  // 1. Theme & Navigation
  // --------------------------------------------------------------------------
  var themeBtn = $("#themeToggle");
  function applyTheme(theme) {
    var isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(isDark));
      themeBtn.textContent = isDark ? "Light" : "Dark";
    }
  }

  try {
    var savedTheme = localStorage.getItem(STORAGE_THEME);
    if (savedTheme === "dark" || savedTheme === "light") applyTheme(savedTheme);
  } catch (e) {}

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem(STORAGE_THEME, next); } catch (e) {}
    });
  }

  var burger = $("#burger");
  var nav = $("#nav");
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
    });
    $$("a", nav).forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  // --------------------------------------------------------------------------
  // 2. RYTHM Rosette (18/20) & Stage Switcher
  // --------------------------------------------------------------------------
  function renderRosette() {
    var container = $("#rosettePetals");
    var noteEl = $("#rosetteNote");
    if (!container) return;

    var gRing = document.createElementNS("http://www.w3.org/2000/svg", "g");
    gRing.setAttribute("class", "rosette-ring");

    var innerCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    innerCircle.setAttribute("r", "26");
    innerCircle.setAttribute("fill", "none");
    innerCircle.setAttribute("stroke", "rgba(255,255,255,0.4)");
    innerCircle.setAttribute("stroke-width", "1.2");
    gRing.appendChild(innerCircle);

    for (var i = 0; i < 20; i++) {
      var coordinated = i < 18;
      var angle = i * 18;
      var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", "M 0 -36 C 22 -58, -22 -84, 0 -114");
      path.setAttribute("transform", "rotate(" + angle + ")");
      path.setAttribute("fill", "none");
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("tabindex", "0");
      path.setAttribute("role", "button");
      path.setAttribute("aria-label", "Performance " + (i + 1) + (coordinated ? ", coordinated" : ", outside coordination scope"));
      path.classList.add("petal");

      if (coordinated) {
        path.setAttribute("stroke", "#E4251B");
        path.setAttribute("stroke-width", "4");
      } else {
        path.setAttribute("stroke", "rgba(255,255,255,0.45)");
        path.setAttribute("stroke-width", "2");
        path.setAttribute("stroke-dasharray", "3 6");
      }

      (function (idx, isCoord, el) {
        function activate() {
          $$(".petal", container).forEach(function (p) { p.classList.remove("active"); });
          el.classList.add("active");
          if (noteEl) {
            noteEl.textContent = "Performance " + (idx + 1) + " of 20 — " +
              (isCoord
                ? "Coordinated with the Dance Club team (illustrative sequence)."
                : "Not counted in the ~18 coordinated performances.");
          }
        }
        el.addEventListener("mouseenter", activate);
        el.addEventListener("click", activate);
        el.addEventListener("keydown", function (ev) {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            activate();
          }
        });
      })(i, coordinated, path);

      gRing.appendChild(path);
    }

    container.innerHTML = "";
    container.appendChild(gRing);

    var stageEl = $(".rosette-stage");
    var readout = $("#stageReadout");
    $$(".stage-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.dataset.stage;
        $$(".stage-btn").forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("active", on);
          b.setAttribute("aria-pressed", String(on));
        });
        if (stageEl) stageEl.setAttribute("data-stage", key);
        if (readout && D.stages[key]) {
          readout.innerHTML = "<strong>" + esc(D.stages[key].title) + ":</strong> " + esc(D.stages[key].text);
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  // 3. People & Leadership — Single-Page 3D Circular Scroll Showcase
  // --------------------------------------------------------------------------
  var activeRoleIdx = 0;

  function buildPeopleShowcase() {
    var svg = $("#orgMap");
    var pillsWrap = $("#rolePills");
    var deckWrap = $("#roleDeck");
    if (!svg || !pillsWrap || !deckWrap) return;

    var roles = D.roles;
    var n = roles.length;
    var cx = 230, cy = 230, R = 148;

    // Build SVG orbit: rotatable ring lines/circles + upright external labels
    var svgHtml = '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="currentColor" opacity="0.12" stroke-dasharray="4 4"/>';
    svgHtml += '<g id="orbitSpinGroup" class="orbit-ring-spin">';

    roles.forEach(function (r, i) {
      var a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      var x = cx + R * Math.cos(a);
      var y = cy + R * Math.sin(a);
      svgHtml += '<line class="orbit-link" data-link-idx="' + i + '" x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '"/>';
    });

    roles.forEach(function (r, i) {
      var a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      var x = cx + R * Math.cos(a);
      var y = cy + R * Math.sin(a);
      svgHtml += '<g class="orbit-node" data-role-idx="' + i + '" tabindex="0" role="button" aria-label="' + esc(r.title + " — " + r.org) + '">' +
        '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="20"/>' +
        '</g>';
    });

    svgHtml += '</g>';
    roles.forEach(function (r, i) {
      svgHtml += '<text class="orbit-label" data-role-idx="' + i + '" text-anchor="middle">' + esc(r.short) + '</text>';
    });
    svgHtml += '<circle cx="' + cx + '" cy="' + cy + '" r="34" fill="#E4251B"/>' +
      '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" fill="#FFFFFF" font-size="13" font-weight="800">GN</text>';
    svg.innerHTML = svgHtml;

    // Role pills
    pillsWrap.innerHTML = roles.map(function (r, i) {
      return '<button class="role-pill" role="tab" aria-selected="false" data-role-idx="' + i + '">' +
        esc(r.short) + '</button>';
    }).join("");

    // 3D role cards
    deckWrap.innerHTML = roles.map(function (r, i) {
      return '<article class="role-card-3d" data-card-idx="' + i + '">' +
        '<div class="role-card-top">' +
          '<span class="role-badge">' + esc(r.badge) + '</span>' +
          '<span class="role-step-tag">' + esc(r.step) + '</span>' +
        '</div>' +
        '<h3>' + esc(r.title) + '</h3>' +
        '<p class="role-org">' + esc(r.org) + ' · ' + esc(r.status) + '</p>' +
        '<p class="role-summary-copy">' + esc(r.summary) + '</p>' +
        '<ul class="role-bullets">' +
          r.bullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") +
        '</ul>' +
      '</article>';
    }).join("");

    setActiveRole(0, 0);
  }

  function setActiveRole(idx, progress) {
    var roles = D.roles;
    var n = roles.length;
    activeRoleIdx = ((idx % n) + n) % n;
    var prevIdx = (activeRoleIdx - 1 + n) % n;
    var nextIdx = (activeRoleIdx + 1) % n;

    // Update SVG circular highlight & rotation
    var degPerStep = 360 / n;
    var rotDeg = typeof progress === "number"
      ? -(progress * (n - 1) * degPerStep)
      : -(activeRoleIdx * degPerStep);

    var spinGroup = $("#orbitSpinGroup");
    if (spinGroup) {
      spinGroup.setAttribute("transform", "rotate(" + rotDeg.toFixed(2) + " 230 230)");
    }

    // Position upright horizontal labels cleanly outside each rotated circle
    var rotRad = (rotDeg * Math.PI) / 180;
    $$(".orbit-label", $("#orgMap")).forEach(function (lbl, i) {
      var a = -Math.PI / 2 + (i * 2 * Math.PI) / n + rotRad;
      var cosA = Math.cos(a);
      var sinA = Math.sin(a);
      var labelR = 148 + 34;
      var lx = 230 + labelR * cosA;
      var ly = 230 + labelR * sinA + (sinA > 0.4 ? 6 : sinA < -0.4 ? -2 : 4);
      var anchor = cosA > 0.35 ? "start" : cosA < -0.35 ? "end" : "middle";
      lbl.setAttribute("x", lx.toFixed(1));
      lbl.setAttribute("y", ly.toFixed(1));
      lbl.setAttribute("text-anchor", anchor);
      lbl.classList.toggle("active", i === activeRoleIdx);
    });

    // Subtle 3D perspective tilt on orbit wrap synced to scroll rotation
    var tiltEl = $("#orbit3dTilt");
    if (tiltEl) {
      var tiltY = Math.sin((rotDeg * Math.PI) / 180) * 10;
      var tiltX = 8 + Math.cos((rotDeg * Math.PI) / 180) * 5;
      tiltEl.style.transform = "rotateX(" + tiltX.toFixed(1) + "deg) rotateY(" + tiltY.toFixed(1) + "deg)";
    }

    $$("#orgMap .orbit-link").forEach(function (ln) {
      ln.classList.toggle("active", Number(ln.dataset.linkIdx) === activeRoleIdx);
    });
    $$("#orgMap .orbit-node").forEach(function (nd) {
      nd.classList.toggle("active", Number(nd.dataset.roleIdx) === activeRoleIdx);
    });

    // Update pills
    $$("#rolePills .role-pill").forEach(function (pill) {
      var on = Number(pill.dataset.roleIdx) === activeRoleIdx;
      pill.classList.toggle("active", on);
      pill.setAttribute("aria-selected", String(on));
    });

    // Update 3D card deck
    $$("#roleDeck .role-card-3d").forEach(function (card) {
      var ci = Number(card.dataset.cardIdx);
      card.classList.remove("is-active", "is-prev", "is-next");
      if (ci === activeRoleIdx) card.classList.add("is-active");
      else if (ci === prevIdx) card.classList.add("is-prev");
      else if (ci === nextIdx) card.classList.add("is-next");
    });

    // Update counter & progress fill
    var counter = $("#peopleStepCounter");
    var fill = $("#peopleProgressFill");
    var current = roles[activeRoleIdx];
    if (counter && current) {
      counter.textContent = current.step + " · " + current.short;
    }
    if (fill) {
      var pct = ((activeRoleIdx + 1) / n) * 100;
      fill.style.width = pct.toFixed(1) + "%";
    }
  }

  function handlePeopleScroll() {
    var track = $("#people");
    if (!track || window.innerWidth <= 960) return;

    var header = $(".site-header");
    var stickyTop = header ? header.offsetHeight : 64;
    var rect = track.getBoundingClientRect();
    var scrollable = Math.max(1, track.offsetHeight - window.innerHeight + stickyTop);
    // Progress starts at 0 the instant .people-sticky locks at top: stickyTop
    var raw = (stickyTop - rect.top) / scrollable;
    var progress = Math.min(1, Math.max(0, raw));
    var n = D.roles.length;
    var idx = Math.min(n - 1, Math.floor(progress * n * 0.999));
    setActiveRole(idx, progress);
  }

  function jumpToRole(idx) {
    var track = $("#people");
    var n = D.roles.length;
    if (track && window.innerWidth > 960 && typeof window.scrollTo === "function") {
      var header = $(".site-header");
      var stickyTop = header ? header.offsetHeight : 64;
      var trackTop = track.offsetTop - stickyTop;
      var scrollable = Math.max(1, track.offsetHeight - window.innerHeight + stickyTop);
      var targetFraction = (idx + 0.5) / n;
      var targetY = trackTop + targetFraction * scrollable;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    } else {
      setActiveRole(idx);
    }
  }

  if (window.addEventListener) {
    window.addEventListener("scroll", handlePeopleScroll, { passive: true });
  }

  document.addEventListener("click", function (e) {
    var roleBtn = e.target.closest("[data-role-idx]");
    if (roleBtn) {
      jumpToRole(Number(roleBtn.dataset.roleIdx));
    }
  });

  document.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches(".orbit-node")) {
      e.preventDefault();
      jumpToRole(Number(e.target.dataset.roleIdx));
    }
  });

  // --------------------------------------------------------------------------
  // 4. Ideas & Projects Deck
  // --------------------------------------------------------------------------
  function renderProjects() {
    var grid = $("#projectsGrid");
    if (!grid) return;

    grid.innerHTML = D.projects.map(function (p, i) {
      return '<article class="project-card card-3d' + (i === 0 ? " open" : "") + '" data-tags="' + esc(p.tags.join(" ")) + '">' +
        '<div>' +
          '<div class="proj-head"><span class="proj-cat">' + esc(p.category) + '</span></div>' +
          '<h3 class="proj-title">' + esc(p.title) + '</h3>' +
          '<p class="proj-summary">' + esc(p.summary) + '</p>' +
        '</div>' +
        '<div>' +
          '<button class="proj-toggle" aria-expanded="' + (i === 0 ? "true" : "false") + '" data-proj-toggle="' + i + '">' + (i === 0 ? "Hide Details" : "View Details") + '</button>' +
          '<div class="proj-details">' +
            '<div class="proj-kv">' +
              '<div><strong>Role:</strong> <span>' + esc(p.role) + '</span></div>' +
              '<div><strong>Outcome:</strong> <span>' + esc(p.outcome) + '</span></div>' +
            '</div>' +
            '<div class="proj-steps">' + p.steps.map(function (s) { return "<span>" + esc(s) + "</span>"; }).join("") + '</div>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join("");

    grid.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-proj-toggle]");
      if (!btn) return;
      var card = btn.closest(".project-card");
      var isOpen = card.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(isOpen));
      btn.textContent = isOpen ? "Hide Details" : "View Details";
    });

    $$("[data-proj-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = btn.dataset.projFilter;
        $$("[data-proj-filter]").forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("active", on);
          b.setAttribute("aria-pressed", String(on));
        });
        $$(".project-card", grid).forEach(function (card) {
          var tags = card.dataset.tags.split(" ");
          card.hidden = !(f === "all" || tags.indexOf(f) !== -1);
        });
      });
    });
  }

  // --------------------------------------------------------------------------
  // 5. Capabilities Constellation (Exact Full 26-Node Web Chart + 5 Interests)
  // --------------------------------------------------------------------------
  var activeSkillIdx = 0;

  function twoLineSplit(t) {
    var w = t.split(" ");
    if (w.length < 2) return [t];
    var best = 1, bd = 1e9;
    for (var i = 1; i < w.length; i++) {
      var d = Math.abs(w.slice(0, i).join(" ").length - w.slice(i).join(" ").length);
      if (d < bd) { bd = d; best = i; }
    }
    return [w.slice(0, best).join(" "), w.slice(best).join(" ")];
  }

  function renderConstellation() {
    var svg = $("#constellationSvg");
    var inspector = $("#skillInspector");
    var intEl = $("#skInt");
    if (!svg || !inspector) return;

    var skills = D.skills;
    var nameToIdx = {};
    skills.forEach(function (s, i) { nameToIdx[s.name] = i; });

    var links = D.skillLinks.map(function (pair) {
      return [nameToIdx[pair[0]], nameToIdx[pair[1]]];
    }).filter(function (pair) {
      return pair[0] != null && pair[1] != null;
    });

    // Exact 3-ring geometry from original HTML, centered inside 1120x720 to prevent label clipping
    var cx = 560, cy = 360;
    var radii = { 1: [290, 265], 2: [185, 165], 3: [92, 84] };
    var byTier = { 1: [], 2: [], 3: [] };
    skills.forEach(function (s, i) {
      if (byTier[s.tier]) byTier[s.tier].push(i);
    });

    var coords = {};
    [1, 2, 3].forEach(function (tier) {
      var list = byTier[tier];
      var offset = tier === 2 ? Math.PI / 8 : tier === 3 ? Math.PI / 6 : 0;
      list.forEach(function (idx, k) {
        var ang = -Math.PI / 2 + offset + (k * 2 * Math.PI) / list.length;
        coords[idx] = {
          x: cx + radii[tier][0] * Math.cos(ang),
          y: cy + radii[tier][1] * Math.sin(ang),
          cos: Math.cos(ang),
          sin: Math.sin(ang),
          tier: tier
        };
      });
    });

    var html = "<g>";
    links.forEach(function (l) {
      var a = coords[l[0]], b = coords[l[1]];
      if (a && b) {
        html += '<line class="c-link" data-a="' + l[0] + '" data-b="' + l[1] + '" x1="' + a.x.toFixed(1) + '" y1="' + a.y.toFixed(1) + '" x2="' + b.x.toFixed(1) + '" y2="' + b.y.toFixed(1) + '"/>';
      }
    });
    html += "</g>";

    html += '<circle cx="' + cx + '" cy="' + cy + '" r="26" fill="var(--fg)"/>' +
      '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="14" font-weight="700" style="fill:var(--bg)">Me</text>';

    skills.forEach(function (s, idx) {
      var p = coords[idx];
      if (!p) return;
      var t = p.tier;
      var r = t === 1 ? 10 : t === 2 ? 7 : 6;
      var fs = t === 1 ? 15 : t === 2 ? 13 : 11.5;
      var lab = "";

      if (t === 1) {
        var an = p.cos > 0.35 ? "start" : p.cos < -0.35 ? "end" : "middle";
        var dx = p.cos > 0.35 ? 16 : p.cos < -0.35 ? -16 : 0;
        var dy = Math.abs(p.cos) <= 0.35 ? (p.sin > 0 ? 28 : -18) : 5;
        lab = '<text x="' + (p.x + dx).toFixed(1) + '" y="' + (p.y + dy).toFixed(1) + '" text-anchor="' + an + '" font-size="' + fs + '" font-weight="600">' + esc(s.name) + "</text>";
      } else {
        var lines = twoLineSplit(s.name);
        lab = lines.map(function (ln, j) {
          return '<text x="' + p.x.toFixed(1) + '" y="' + (p.y + r + 14 + j * (fs + 1)).toFixed(1) + '" text-anchor="middle" font-size="' + fs + '">' + esc(ln) + "</text>";
        }).join("");
      }

      html += '<g class="c-node t' + t + '" data-skill-idx="' + idx + '" tabindex="0" role="button" aria-label="' + esc(s.name) + '">' +
        '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + r + '"/>' +
        lab +
      "</g>";
    });

    svg.innerHTML = html;

    // Personal interests (Tier 4) listed below just like the original HTML
    var interests = skills.filter(function (s) { return s.tier === 4; }).map(function (s) { return s.name; });
    if (intEl) {
      intEl.textContent = interests.length ? "Personal interests, not mapped: " + interests.join(", ") + "." : "";
    }

    var tierLabel = { 1: "Primary", 2: "Secondary", 3: "Technical", 4: "Interest" };

    function selectSkill(idx, highlightMode) {
      activeSkillIdx = idx;
      var sk = skills[idx];
      if (!sk) return;
      var connected = {};
      var connectedNames = [];

      $$(".c-link", svg).forEach(function (ln) {
        var a = Number(ln.dataset.a), b = Number(ln.dataset.b);
        var match = a === idx || b === idx;
        ln.classList.toggle("active", match);
        ln.classList.toggle("dim", highlightMode && !match);
        if (match) {
          connected[a] = true;
          connected[b] = true;
          var other = a === idx ? b : a;
          connectedNames.push({ idx: other, name: skills[other].name });
        }
      });

      $$(".c-node", svg).forEach(function (nd) {
        var k = Number(nd.dataset.skillIdx);
        nd.classList.toggle("active", k === idx);
        nd.classList.toggle("dim", highlightMode && k !== idx && !connected[k]);
      });

      inspector.innerHTML =
        '<span class="role-badge">' + esc(tierLabel[sk.tier]) + "</span>" +
        "<h3>" + esc(sk.name) + "</h3>" +
        '<p class="clean-p" style="margin-bottom:10px">' + esc(sk.note || "No note yet.") + "</p>" +
        '<span class="eyebrow">Connects to</span>' +
        '<div class="skill-connects">' +
        (connectedNames.length
          ? connectedNames.map(function (c) {
              return '<button type="button" data-jump-skill="' + c.idx + '">' + esc(c.name) + "</button>";
            }).join("")
          : '<span class="eyebrow">Standalone capability</span>') +
        "</div>";
    }

    function clearHighlight() {
      $$(".c-link", svg).forEach(function (ln) { ln.classList.remove("active", "dim"); });
      $$(".c-node", svg).forEach(function (nd) { nd.classList.remove("dim"); });
    }

    svg.addEventListener("click", function (e) {
      var node = e.target.closest("[data-skill-idx]");
      if (node) selectSkill(Number(node.dataset.skillIdx), true);
    });

    svg.addEventListener("mouseover", function (e) {
      var node = e.target.closest("[data-skill-idx]");
      if (node) selectSkill(Number(node.dataset.skillIdx), true);
    });

    svg.addEventListener("mouseleave", clearHighlight);

    svg.addEventListener("focusin", function (e) {
      var node = e.target.closest("[data-skill-idx]");
      if (node) selectSkill(Number(node.dataset.skillIdx), true);
    });

    svg.addEventListener("focusout", clearHighlight);

    svg.addEventListener("keydown", function (e) {
      if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-skill-idx]")) {
        e.preventDefault();
        selectSkill(Number(e.target.dataset.skillIdx), true);
      }
    });

    inspector.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-jump-skill]");
      if (btn) selectSkill(Number(btn.dataset.jumpSkill), true);
    });

    selectSkill(activeSkillIdx, false);
  }

  // --------------------------------------------------------------------------
  // 6. Interactive Minimalist CV
  // --------------------------------------------------------------------------
  var cvFocus = "balanced";
  var defaultContacts = {
    email: D.profile.email || "",
    linkedin: D.profile.linkedin || "",
    phone: D.profile.phone || ""
  };
  var contacts = {
    email: defaultContacts.email,
    linkedin: defaultContacts.linkedin,
    phone: defaultContacts.phone
  };

  try {
    var savedContacts = JSON.parse(localStorage.getItem(STORAGE_CONTACTS) || "{}");
    if (savedContacts && typeof savedContacts === "object") {
      if (savedContacts.email !== undefined) contacts.email = savedContacts.email;
      if (savedContacts.linkedin !== undefined) contacts.linkedin = savedContacts.linkedin;
      if (savedContacts.phone !== undefined) contacts.phone = savedContacts.phone;
    }
  } catch (e) {}

  function saveContacts() {
    try { localStorage.setItem(STORAGE_CONTACTS, JSON.stringify(contacts)); } catch (e) {}
  }

  function renderCV() {
    var sheet = $("#cvSheet");
    if (!sheet) return;

    var contactFields = [
      { key: "email", label: "Email", ph: "Add email" },
      { key: "linkedin", label: "LinkedIn", ph: "Add LinkedIn URL" },
      { key: "phone", label: "Phone", ph: "Add phone" }
    ];

    var headerHtml =
      '<div class="cv-header">' +
        '<div>' +
          '<h1>' + esc(D.profile.name) + '</h1>' +
          '<div class="cv-subtitle">' + esc(D.profile.degree) + ' · ' + esc(D.profile.location) + '</div>' +
          '<div class="cv-contacts">' +
            contactFields.map(function (cf) {
              var val = contacts[cf.key] || "";
              return '<span class="cv-contact-item' + (!val ? " empty-print" : "") + '" data-ci="' + cf.key + '">' +
                '<strong>' + cf.label + ':</strong> ' +
                '<span class="cv-edit" contenteditable="true" role="textbox" aria-label="' + cf.label + '" data-contact-key="' + cf.key + '" data-placeholder="' + cf.ph + '">' + esc(val) + '</span>' +
              '</span>';
            }).join("") +
          '</div>' +
        '</div>' +
      '</div>';

    var kpiHtml =
      '<div class="cv-kpis">' +
        '<div><b>97.6%</b><span>Class XII · CBSE</span></div>' +
        '<div><b>95%</b><span>Class X · AP State Board</span></div>' +
        '<div><b>≈18/20</b><span>Annual-Day Performances Coordinated</span></div>' +
      '</div>';

    var profileHtml =
      '<div class="cv-section">' +
        '<h3>Profile</h3>' +
        '<p style="margin:0;font-size:8.7pt;color:#262522;">' + esc(D.profile.summary) + '</p>' +
      '</div>';

    var sectionsHtml = D.cvSections.map(function (sec) {
      var secMatch = cvFocus === "balanced" || sec.focus.indexOf(cvFocus) !== -1;
      return '<div class="cv-section' + (!secMatch ? " dimmed" : "") + '">' +
        '<h3>' + esc(sec.title) + '</h3>' +
        sec.rows.map(function (row) {
          var isHi = cvFocus !== "balanced" && row.tags.indexOf(cvFocus) !== -1;
          return '<div class="cv-row' + (isHi ? " highlighted" : "") + '">' +
            '<div class="cv-row-label">' + esc(row.label) + '</div>' +
            '<div class="cv-row-body">' +
              '<strong>' + esc(row.title) + '</strong>' +
              (row.org ? '<span class="cv-org"> · ' + esc(row.org) + '</span>' : '') +
              (row.detail ? '<p>' + esc(row.detail) + '</p>' : '') +
            '</div>' +
          '</div>';
        }).join("") +
      '</div>';
    }).join("");

    sheet.innerHTML = headerHtml + profileHtml + kpiHtml + sectionsHtml;

    $$(".cv-edit", sheet).forEach(function (el) {
      el.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") ev.preventDefault();
      });
      el.addEventListener("input", function () {
        var k = el.dataset.contactKey;
        var val = el.textContent.trim();
        contacts[k] = val;
        var item = el.closest(".cv-contact-item");
        if (item) item.classList.toggle("empty-print", !val);
        saveContacts();
      });
    });
  }

  $$("[data-cv-focus]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      cvFocus = btn.dataset.cvFocus;
      $$("[data-cv-focus]").forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      renderCV();
      var status = $("#cvStatus");
      if (status) {
        var labels = {
          balanced: "Showing balanced full-profile view.",
          leadership: "Highlighting Leadership & Event Operations entries.",
          business: "Highlighting Business, Economics, Finance & EV Research entries."
        };
        status.textContent = labels[cvFocus] || "";
      }
    });
  });

  var printBtn = $("#printCvBtn");
  if (printBtn) {
    printBtn.addEventListener("click", function () {
      window.print();
    });
  }

  var resetBtn = $("#resetContactBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      contacts = {
        email: defaultContacts.email,
        linkedin: defaultContacts.linkedin,
        phone: defaultContacts.phone
      };
      saveContacts();
      renderCV();
      var status = $("#cvStatus");
      if (status) status.textContent = "Contact fields restored to default profile details.";
    });
  }

  var copyBtn = $("#copySummaryBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = D.profile.name + "\n" +
        D.profile.degree + " — " + D.profile.university + "\n" +
        "Email: " + (contacts.email || defaultContacts.email) + " | Phone: " + (contacts.phone || defaultContacts.phone) + "\n" +
        "LinkedIn: " + (contacts.linkedin || defaultContacts.linkedin) + "\n" +
        "Academics: Class XII 97.6% (CBSE), Class X 95% (AP Board)\n" +
        "Experience: Class Representative, AI Pulse (Former GS), Pitch Fest Coordination (Global Week 2026), Sports Club Member, Dance Club VP (~18/20 annual-day performances coordinated).\n" +
        "Research: Electric Vehicles in India (NGM Conference).\n" +
        "Skills: Leadership, Event Management, Python, MySQL, Excel, Orange Data Mining.";

      var status = $("#cvStatus");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          if (status) status.textContent = "CV summary copied to clipboard.";
        }, function () {
          if (status) status.textContent = "Clipboard access unavailable; use Print / Save PDF.";
        });
      } else if (status) {
        status.textContent = "Clipboard API unavailable in this context.";
      }
    });
  }

  // Initialize all sections
  renderRosette();
  buildPeopleShowcase();
  renderProjects();
  renderConstellation();
  renderCV();
})();
