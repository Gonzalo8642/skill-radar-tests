/* ============================================================
   Skill Radar — static trading-card generator
   All card data lives in the URL hash:  #d=<base64url JSON>
   ============================================================ */
(() => {
  "use strict";

  /* ---------------- themes ---------------- */

  const THEMES = {
    holo:   { name: "Holo",   a1: "#22d3ee", a2: "#a78bfa", a3: "#f472b6", glow: "rgba(167,139,250,0.50)" },
    ember:  { name: "Ember",  a1: "#fb923c", a2: "#f43f5e", a3: "#fbbf24", glow: "rgba(244,63,94,0.45)" },
    aurora: { name: "Aurora", a1: "#34d399", a2: "#22d3ee", a3: "#818cf8", glow: "rgba(52,211,153,0.45)" },
    royal:  { name: "Royal",  a1: "#fbbf24", a2: "#f59e0b", a3: "#c084fc", glow: "rgba(251,191,36,0.40)" },
  };

  const MAX_SKILLS = 12;
  const STORE_KEY = "skillradar.edit";

  const SAMPLE = {
    name: "Alex Rivera",
    title: "Full-Stack Developer",
    theme: "holo",
    skills: [
      { n: "JavaScript", l: 9 },
      { n: "TypeScript", l: 8 },
      { n: "UI Design", l: 7 },
      { n: "DevOps", l: 5 },
      { n: "Python", l: 7 },
      { n: "Communication", l: 8 },
    ],
  };

  /* ---------------- state ---------------- */

  let state = { name: "", title: "", theme: "holo", skills: [] };
  let uid = 0;
  let hashTimer = null;

  function normalize(s) {
    const skills = Array.isArray(s && s.s)
      ? s.s
          .filter((x) => Array.isArray(x))
          .slice(0, MAX_SKILLS)
          .map((x) => ({
            n: String(x[0] == null ? "" : x[0]).slice(0, 24),
            l: Math.min(10, Math.max(1, Math.round(Number(x[1]) || 1))),
          }))
      : [];
    return {
      name: String((s && s.n) || "").slice(0, 40),
      title: String((s && s.t) || "").slice(0, 60),
      theme: THEMES[s && s.th] ? s.th : "holo",
      skills,
    };
  }

  function compact(s) {
    return { v: 1, n: s.name, t: s.title, th: s.theme, s: s.skills.map((k) => [k.n, k.l]) };
  }

  /* ---------------- URL encoding (unicode-safe base64url) ---------------- */

  function encodeState(s) {
    const bytes = new TextEncoder().encode(JSON.stringify(compact(s)));
    let bin = "";
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodeState(str) {
    str = str.replace(/-/g, "+").replace(/_/g, "/");
    while (str.length % 4) str += "=";
    const bin = atob(str);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  function serialOf(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return "#" + h.toString(16).toUpperCase().padStart(4, "0").slice(-4);
  }

  /* ---------------- small helpers ---------------- */

  const $ = (sel) => document.querySelector(sel);

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (_) { /* noop */ }
      ta.remove();
      return ok;
    }
  }

  function flash(el, msg, ok = true) {
    el.textContent = msg;
    el.style.color = ok ? "" : "#fb7185";
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.textContent = ""; }, 2600);
  }

  /* ---------------- radar chart (SVG) ---------------- */

  function buildRadar(skills) {
    const n = skills.length;
    const W = 440, H = 400, cx = 220, cy = 200, R = 118;
    const gid = "radarGrad-" + ++uid;
    const svg = svgEl("svg", {
      viewBox: `0 0 ${W} ${H}`,
      class: "radar",
      role: "img",
      "aria-label": "Radar chart of " + n + " skills",
    });

    const angleOf = (i) => -Math.PI / 2 + (n > 1 ? (i * 2 * Math.PI) / n : 0);
    const pt = (i, r) => [cx + r * Math.cos(angleOf(i)), cy + r * Math.sin(angleOf(i))];

    const defs = svgEl("defs");
    const grad = svgEl("linearGradient", { id: gid, x1: "0", y1: "0", x2: "1", y2: "1" });
    const s1 = svgEl("stop", { offset: "0%" });
    s1.style.stopColor = "var(--c1)";
    const s2 = svgEl("stop", { offset: "100%" });
    s2.style.stopColor = "var(--c2)";
    grad.append(s1, s2);
    defs.append(grad);
    svg.append(defs);

    // grid rings
    for (let ring = 1; ring <= 5; ring++) {
      const r = (R * ring) / 5;
      let shape;
      if (n >= 3) {
        shape = svgEl("polygon", {
          points: skills.map((_, i) => pt(i, r).map((v) => v.toFixed(1)).join(",")).join(" "),
          class: "radar__grid" + (ring === 5 ? " radar__grid--outer" : ""),
        });
      } else {
        shape = svgEl("circle", { cx, cy, r: r.toFixed(1), class: "radar__grid" + (ring === 5 ? " radar__grid--outer" : "") });
      }
      svg.append(shape);
    }

    // spokes
    for (let i = 0; i < n; i++) {
      const [x, y] = pt(i, R);
      svg.append(svgEl("line", { x1: cx, y1: cy, x2: x.toFixed(1), y2: y.toFixed(1), class: "radar__spoke" }));
    }

    // labels
    const fontSize = n <= 6 ? 13 : n <= 8 ? 11.5 : 10.5;
    skills.forEach((s, i) => {
      const [x, y] = pt(i, R + 16);
      const a = angleOf(i);
      const cos = Math.cos(a), sin = Math.sin(a);
      const anchor = cos > 0.35 ? "start" : cos < -0.35 ? "end" : "middle";
      const dy = sin < -0.35 ? "-0.4em" : sin > 0.35 ? "0.95em" : "0.3em";
      const text = svgEl("text", {
        x: x.toFixed(1), y: y.toFixed(1),
        "text-anchor": anchor, dy,
        class: "radar__label",
      });
      text.style.fontSize = fontSize + "px";
      const label = s.n.length > 14 ? s.n.slice(0, 13) + "…" : s.n;
      text.textContent = label;
      svg.append(text);
    });

    // data shape
    const dataPts = skills.map((s, i) => pt(i, (R * s.l) / 10));
    const data = svgEl("g", { class: "radar__data-g" });
    if (n >= 3) {
      data.append(svgEl("polygon", {
        points: dataPts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" "),
        class: "radar__data",
      }));
    } else if (n === 2) {
      const [p0, p1] = dataPts;
      data.append(svgEl("line", {
        x1: p0[0].toFixed(1), y1: p0[1].toFixed(1),
        x2: p1[0].toFixed(1), y2: p1[1].toFixed(1),
        class: "radar__data",
      }));
    } else if (n === 1) {
      data.append(svgEl("circle", {
        cx: dataPts[0][0].toFixed(1), cy: dataPts[0][1].toFixed(1),
        r: ((R * skills[0].l) / 10).toFixed(1),
        class: "radar__data",
      }));
    }
    svg.append(data);

    // vertex dots
    dataPts.forEach((p) => {
      svg.append(svgEl("circle", { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 3.5, class: "radar__dot" }));
    });

    // point the gradient at this instance
    const dataShape = data.querySelector(".radar__data");
    if (dataShape) {
      dataShape.style.fill = `url(#${gid})`;
      dataShape.style.stroke = `url(#${gid})`;
    }
    return svg;
  }

  /* ---------------- card renderer ---------------- */

  function renderCard(s) {
    const theme = THEMES[s.theme] || THEMES.holo;
    const skills = s.skills.filter((k) => k.n && k.n.trim());
    const name = s.name.trim() || "Your Name";
    const title = s.title.trim();
    const avg = skills.length
      ? (skills.reduce((a, k) => a + k.l, 0) / skills.length).toFixed(1)
      : "—";
    const peak = skills.length ? skills.reduce((a, b) => (b.l > a.l ? b : a)).n : "—";

    const card = document.createElement("div");
    card.className = "card";
    card.style.setProperty("--c1", theme.a1);
    card.style.setProperty("--c2", theme.a2);
    card.style.setProperty("--c3", theme.a3);
    card.style.setProperty("--glow", theme.glow);

    const chartHtml = skills.length
      ? buildRadar(skills).outerHTML
      : '<div class="card__empty">Add skills to draw the radar</div>';

    const skillsHtml = skills.length
      ? skills.map((k) => `
        <div class="skill-line">
          <span class="skill-line__name" title="${escapeHtml(k.n)}">${escapeHtml(k.n)}</span>
          <span class="skill-line__bar"><i style="width:${k.l * 10}%"></i></span>
          <span class="skill-line__val">${k.l}</span>
        </div>`).join("")
      : '<div class="card__empty">No skills yet</div>';

    card.innerHTML = `
      <div class="card__inner">
        <div class="card__top">
          <span class="card__brand">◆ SKILL RADAR</span>
          <span class="card__serial">${escapeHtml(serialOf(encodeState(s)))}</span>
        </div>
        <div class="card__identity">
          <h2 class="card__name">${escapeHtml(name)}</h2>
          ${title ? `<p class="card__title">${escapeHtml(title)}</p>` : ""}
        </div>
        <div class="card__chart">${chartHtml}</div>
        <div class="card__skills">${skillsHtml}</div>
        <div class="card__footer">
          <span>${skills.length} ${skills.length === 1 ? "skill" : "skills"} · avg ${avg}</span>
          <span class="peak">peak: ${escapeHtml(peak)}</span>
        </div>
      </div>`;
    return card;
  }

  /* ---------------- editor ---------------- */

  const fName = $("#f-name");
  const fTitle = $("#f-title");
  const skillRows = $("#skill-rows");
  const addBtn = $("#btn-add-skill");
  const previewStage = $("#preview-stage");
  const cardStage = $("#card-stage");
  const editorView = $("#editor-view");
  const cardView = $("#card-view");

  function applyThemeVars(themeName) {
    const t = THEMES[themeName] || THEMES.holo;
    const root = document.documentElement.style;
    root.setProperty("--c1", t.a1);
    root.setProperty("--c2", t.a2);
    root.setProperty("--c3", t.a3);
    root.setProperty("--glow", t.glow);
    document.querySelectorAll(".swatch").forEach((b) => {
      const th = THEMES[b.dataset.theme];
      b.style.background = `linear-gradient(135deg, ${th.a1}, ${th.a2}, ${th.a3})`;
      b.setAttribute("aria-pressed", String(b.dataset.theme === themeName));
    });
  }

  function setSliderFill(range) {
    range.style.setProperty("--fill", Number(range.value) * 10 + "%");
  }

  function addSkillRow(name = "", level = 5, focus = false) {
    const row = document.createElement("div");
    row.className = "skill-row";
    row.setAttribute("role", "listitem");
    row.innerHTML = `
      <input type="text" class="skill-name" maxlength="24" placeholder="e.g. JavaScript" autocomplete="off" spellcheck="false" aria-label="Skill name">
      <input type="range" class="skill-range" min="1" max="10" step="1" value="${level}" aria-label="Skill level, 1 to 10">
      <output class="skill-val" for="skill-range">${level}</output>
      <button type="button" class="skill-remove" aria-label="Remove skill">×</button>`;

    const nameInput = row.querySelector(".skill-name");
    const range = row.querySelector(".skill-range");
    const out = row.querySelector(".skill-val");
    const remove = row.querySelector(".skill-remove");
    nameInput.value = name;
    setSliderFill(range);

    nameInput.addEventListener("input", () => syncFromForm());
    nameInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addSkill();
      }
    });
    range.addEventListener("input", () => {
      out.textContent = range.value;
      setSliderFill(range);
      syncFromForm();
    });
    remove.addEventListener("click", () => {
      row.remove();
      syncFromForm();
    });

    skillRows.append(row);
    updateAddBtn();
    if (focus) nameInput.focus();
  }

  function addSkill() {
    if (skillRows.children.length >= MAX_SKILLS) return;
    addSkillRow("", 5, true);
    syncFromForm();
  }

  function updateAddBtn() {
    const full = skillRows.children.length >= MAX_SKILLS;
    addBtn.disabled = full;
    addBtn.textContent = full ? "Max 12 skills" : "+ Add skill";
  }

  function readForm() {
    state.name = fName.value;
    state.title = fTitle.value;
    state.skills = Array.from(skillRows.children).map((row) => ({
      n: row.querySelector(".skill-name").value.trim().slice(0, 24),
      l: Math.round(Number(row.querySelector(".skill-range").value) || 1),
    }));
  }

  function fillForm() {
    fName.value = state.name;
    fTitle.value = state.title;
    applyThemeVars(state.theme);
    skillRows.innerHTML = "";
    (state.skills.length ? state.skills : [{ n: "", l: 5 }]).forEach((s) =>
      addSkillRow(s.n, s.l)
    );
    renderPreview();
  }

  function renderPreview() {
    previewStage.replaceChildren(renderCard(state));
  }

  function syncFromForm() {
    readForm();
    renderPreview();
    scheduleHash();
  }

  function scheduleHash() {
    clearTimeout(hashTimer);
    hashTimer = setTimeout(() => {
      history.replaceState(null, "", "#d=" + encodeState(state));
    }, 250);
  }

  function writeHashNow() {
    clearTimeout(hashTimer);
    history.replaceState(null, "", "#d=" + encodeState(state));
  }

  /* ---------------- views ---------------- */

  function showCardView() {
    cardStage.replaceChildren(renderCard(state));
    editorView.hidden = true;
    cardView.hidden = false;
    window.scrollTo(0, 0);
  }

  function showEditorView() {
    cardView.hidden = true;
    editorView.hidden = false;
    window.scrollTo(0, 0);
  }

  /* ---------------- wiring ---------------- */

  function bind() {
    fName.addEventListener("input", syncFromForm);
    fTitle.addEventListener("input", syncFromForm);
    addBtn.addEventListener("click", addSkill);

    document.querySelectorAll(".swatch").forEach((b) => {
      b.addEventListener("click", () => {
        state.theme = b.dataset.theme;
        applyThemeVars(state.theme);
        renderPreview();
        scheduleHash();
      });
    });

    // editor: copy + view
    $("#btn-copy-editor").addEventListener("click", async () => {
      readForm();
      writeHashNow();
      const ok = await copyText(location.href);
      flash($("#editor-copy-status"),
        ok ? "Link copied — send it to anyone!" : "Copy blocked by the browser — copy the URL from the address bar.", ok);
    });
    $("#btn-view-card").addEventListener("click", () => {
      readForm();
      writeHashNow();
      showCardView();
    });

    // card view: copy / edit / new
    $("#btn-copy-card").addEventListener("click", async () => {
      const ok = await copyText(location.href);
      flash($("#card-copy-status"),
        ok ? "Link copied — send it to anyone!" : "Copy blocked by the browser — copy the URL from the address bar.", ok);
    });
    $("#btn-edit-card").addEventListener("click", () => {
      try { sessionStorage.setItem(STORE_KEY, JSON.stringify(compact(state))); } catch (e) { /* noop */ }
      history.replaceState(null, "", location.pathname + location.search);
      fillForm();
      showEditorView();
    });
    $("#btn-new-card").addEventListener("click", () => {
      try { sessionStorage.removeItem(STORE_KEY); } catch (e) { /* noop */ }
      state = { name: "", title: "", theme: "holo", skills: [] };
      history.replaceState(null, "", location.pathname + location.search);
      fillForm();
      showEditorView();
    });

    window.addEventListener("hashchange", () => {
      const m = location.hash.match(/^#d=([A-Za-z0-9_-]+)/);
      if (m) {
        try {
          state = normalize(decodeState(m[1]));
          applyThemeVars(state.theme);
          showCardView();
          return;
        } catch (e) { /* fall through to editor */ }
      }
      showEditorView();
    });
  }

  /* ---------------- init ---------------- */

  function init() {
    bind();

    // shared link?
    const m = location.hash.match(/^#d=([A-Za-z0-9_-]+)/);
    if (m) {
      try {
        const s = decodeState(m[1]);
        if (s && typeof s === "object") {
          state = normalize(s);
          applyThemeVars(state.theme);
          showCardView();
          return;
        }
      } catch (e) { /* bad hash — fall through */ }
    }

    // restore in-progress edit?
    let restored = false;
    try {
      const saved = sessionStorage.getItem(STORE_KEY);
      if (saved) {
        const s = JSON.parse(saved);
        if (s && typeof s === "object") {
          state = normalize(s);
          restored = true;
        }
      }
    } catch (e) { /* noop */ }

    if (!restored) state = JSON.parse(JSON.stringify(SAMPLE));
    applyThemeVars(state.theme);
    fillForm();
    showEditorView();
    writeHashNow();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
