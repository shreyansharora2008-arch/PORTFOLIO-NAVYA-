/* ==========================================================================
   SINGLE-TAB PORTFOLIO CONTROLLER — MUN USG DELEGATE AFFAIRS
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
  // 1. Theme Toggle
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

  // --------------------------------------------------------------------------
  // 2. Single-Tab Navigation (with 3D Panel Transition & Keyboard Arrows)
  // --------------------------------------------------------------------------
  var tabButtons = $$("[role='tab'][data-tab]");
  var tabPanels = $$("[role='tabpanel']");

  function activateTab(tabKey) {
    tabButtons.forEach(function (btn) {
      var active = btn.dataset.tab === tabKey;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    tabPanels.forEach(function (panel) {
      var match = panel.id === "panel-" + tabKey;
      panel.hidden = !match;
      panel.classList.toggle("active", match);
    });

    if (typeof window.refreshScroll3D === "function") {
      window.refreshScroll3D();
    }
  }

  tabButtons.forEach(function (btn, idx) {
    btn.addEventListener("click", function () {
      activateTab(btn.dataset.tab);
    });
    btn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        var nextIdx = e.key === "ArrowRight"
          ? (idx + 1) % tabButtons.length
          : (idx - 1 + tabButtons.length) % tabButtons.length;
        tabButtons[nextIdx].focus();
        activateTab(tabButtons[nextIdx].dataset.tab);
      }
    });
  });

  document.addEventListener("click", function (e) {
    var jump = e.target.closest("[data-goto-tab]");
    if (jump) {
      activateTab(jump.dataset.gotoTab);
    }
  });

  // --------------------------------------------------------------------------
  // 3. Render Overview Highlights & Contact Copy Actions
  // --------------------------------------------------------------------------
  function copyTextSafely(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return false; });
    }
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand && document.execCommand("copy");
      document.body.removeChild(ta);
      return Promise.resolve(!!ok);
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  function initOverviewContacts() {
    var statusEl = $("#overviewContactStatus");
    $$("[data-copy-value]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var val = btn.dataset.copyValue || "";
        var label = btn.dataset.copyLabel || "Contact";
        copyTextSafely(val).then(function (ok) {
          $$("[data-copy-value]").forEach(function (b) { b.classList.remove("copied"); });
          btn.classList.add("copied");
          if (statusEl) {
            statusEl.textContent = ok
              ? label + " copied: " + val
              : label + ": " + val;
          }
          setTimeout(function () {
            btn.classList.remove("copied");
          }, 2200);
        });
      });
    });
  }

  function renderOverview() {
    var wrap = $("#overviewHighlights");
    if (!wrap) return;
    wrap.innerHTML = D.highlights.map(function (item, idx) {
      return '<div class="kpi-card card-3d scroll-3d-item" style="--stagger:' + (idx * 80) + 'ms">' +
        '<b class="kpi-num-anim" style="animation-delay:' + (idx * 90) + 'ms">' + esc(item.value) + "</b>" +
        "<span>" + esc(item.label) + "</span>" +
      "</div>";
    }).join("");
  }

  // --------------------------------------------------------------------------
  // 4. Render Curated Relevant Experience
  // --------------------------------------------------------------------------
  function renderExperience() {
    var grid = $("#experienceGrid");
    var countEl = $("#expCount");
    if (!grid) return;

    if (countEl) {
      countEl.textContent = D.relevantExperiences.length + " Relevant Roles";
    }

    grid.innerHTML = D.relevantExperiences.map(function (exp, idx) {
      return '<article class="exp-card card-3d scroll-3d-item" style="--stagger:' + (idx * 70) + 'ms">' +
        '<div class="exp-top">' +
          '<span class="exp-tag">' + esc(exp.tag) + "</span>" +
          '<span class="eyebrow">' + esc(exp.period) + "</span>" +
        "</div>" +
        '<h3><span class="kinetic-title">' + esc(exp.title) + "</span></h3>" +
        '<p class="exp-org">' + esc(exp.org) + "</p>" +
        '<p class="exp-rel">' + esc(exp.relevance) + "</p>" +
        '<ul class="exp-points">' +
          exp.points.map(function (pt) { return "<li>" + esc(pt) + "</li>"; }).join("") +
        "</ul>" +
      "</article>";
    }).join("");
  }

  // --------------------------------------------------------------------------
  // 5. Render 4 Core Delegate Affairs Capabilities inside Overview
  // --------------------------------------------------------------------------
  function renderPillars() {
    var grid = $("#pillarsGrid");
    if (!grid) return;

    grid.innerHTML = D.delegatePillars.map(function (p, idx) {
      return '<article class="pillar-card card-3d scroll-3d-item" style="--stagger:' + (idx * 70) + 'ms">' +
        '<div class="pillar-proof">' + esc(p.proof) + "</div>" +
        '<h3><span class="kinetic-title">' + esc(p.title) + "</span></h3>" +
        "<p>" + esc(p.detail) + "</p>" +
      "</article>";
    }).join("");
  }

  // --------------------------------------------------------------------------
  // 6. Render Tailored A4 CV
  // --------------------------------------------------------------------------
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
    var saved = JSON.parse(localStorage.getItem(STORAGE_CONTACTS) || "{}");
    if (saved && typeof saved === "object") {
      if (saved.email !== undefined) contacts.email = saved.email;
      if (saved.linkedin !== undefined) contacts.linkedin = saved.linkedin;
      if (saved.phone !== undefined) contacts.phone = saved.phone;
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
        "<h1>" + esc(D.profile.name) + "</h1>" +
        '<div class="cv-subtitle">' + esc(D.profile.targetRole) + " · " + esc(D.profile.degree) + " · " + esc(D.profile.location) + "</div>" +
        '<div class="cv-contacts">' +
          contactFields.map(function (cf) {
            var val = contacts[cf.key] || "";
            return '<span class="cv-contact-item' + (!val ? " empty-print" : "") + '">' +
              "<strong>" + cf.label + ":</strong> " +
              '<span class="cv-edit" contenteditable="true" role="textbox" aria-label="' + cf.label + '" data-contact-key="' + cf.key + '" data-placeholder="' + cf.ph + '">' + esc(val) + "</span>" +
            "</span>";
          }).join("") +
        "</div>" +
      "</div>";

    var profileHtml =
      '<div class="cv-section">' +
        "<h3>Application Profile</h3>" +
        '<p style="margin:0;font-size:10pt;line-height:1.52;color:#262522;">' + esc(D.profile.pitch) + "</p>" +
      "</div>";

    var kpiHtml =
      '<div class="cv-kpis">' +
        D.highlights.map(function (item) {
          return "<div><b>" + esc(item.value) + "</b><span>" + esc(item.label) + "</span></div>";
        }).join("") +
      "</div>";

    var sectionsHtml = D.cvSections.map(function (sec) {
      return '<div class="cv-section">' +
        "<h3>" + esc(sec.title) + "</h3>" +
        sec.rows.map(function (row) {
          return '<div class="cv-row">' +
            '<div class="cv-row-label">' + esc(row.label) + "</div>" +
            '<div class="cv-row-body">' +
              "<strong>" + esc(row.title) + "</strong>" +
              (row.org ? '<span class="cv-org"> · ' + esc(row.org) + "</span>" : "") +
              (row.detail ? "<p>" + esc(row.detail) + "</p>" : "") +
            "</div>" +
          "</div>";
        }).join("") +
      "</div>";
    }).join("");

    sheet.innerHTML = '<div class="cv-top-group">' + headerHtml + profileHtml + kpiHtml + "</div>" +
      '<div class="cv-body-group">' + sectionsHtml + "</div>";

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
        D.profile.targetRole + " | " + D.profile.degree + "\n" +
        "Email: " + (contacts.email || defaultContacts.email) + " | Phone: " + (contacts.phone || defaultContacts.phone) + "\n" +
        "LinkedIn: " + (contacts.linkedin || defaultContacts.linkedin) + "\n" +
        "Relevant Experience: Pitch Fest Coordination (forms, docs, scheduling), Class Representative (student-faculty correspondence), Global Week 2026 Management Team, AI Pulse Former GS, Sports Club Documentation & Excel, Dance Club VP (~18/20 live acts coordinated).";

      var status = $("#cvStatus");
      copyTextSafely(text).then(function (ok) {
        if (status) {
          status.textContent = ok
            ? "Tailored summary copied to clipboard."
            : "Clipboard access unavailable; use Print / Save PDF.";
        }
      });
    });
  }

  renderOverview();
  initOverviewContacts();
  renderExperience();
  renderPillars();
  renderCV();
  if (typeof window.refreshScroll3D === "function") {
    window.refreshScroll3D();
  }
})();
