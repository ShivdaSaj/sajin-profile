// The two tab pages. Shared: intro veil with rolling digits, status strip, tab labels from /api/content.
// Website: a lanyard pass that drops in, hangs from a strap and swings with simple pendulum physics; drag it,
// let go and it swings back; a click (not a drag) opens the website. Get in touch: a letter with a single-choice
// "RE" line, a signature pad and an intake ticket that updates as the letter is written, then is stamped on send.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const page = document.body.dataset.page;
const pad = (n, w = 2) => String(n).padStart(w, "0");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const day = (d) => `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
const setText = (id, v) => { const el = document.getElementById(id); if (el && v != null) el.textContent = v; };

// ---------- intro veil: digits roll to today's date, then the veil lifts ----------
function veil() {
  const box = $("#veilCount"), target = pad(new Date().getDate());
  if (reduced || !box) { document.body.classList.add("is-ready", "no-veil"); return; }
  const cols = [...target].map((d, i) => { const col = document.createElement("span"); col.className = "col";
    const seq = [...Array(10 + i * 4)].map((_, k) => (k + 3 * i) % 10).concat(+d); col.append(...seq.map((x) => Object.assign(document.createElement("span"), { textContent: x })));
    col.dataset.n = seq.length - 1; return col; });
  box.replaceChildren(...cols);
  requestAnimationFrame(() => requestAnimationFrame(() => cols.forEach((c) => (c.style.transform = `translateY(-${c.dataset.n}em)`))));
  setTimeout(() => document.body.classList.add("is-ready"), 1150);
  setTimeout(() => document.body.classList.remove("is-intro"), 2100);
}

// ---------- status strip: Gulf time, frame rate, availability ----------
function hud() {
  const el = $(".hud"); if (!el) return;
  el.innerHTML = '<span>GST :: <b id="hT">--:--</b></span><span>FPS :: <b id="hF">--</b></span><span>LCP :: <b id="hL">--</b></span><span>Status :: <b class="pulse">Available</b></span><span>Reply :: <b>≤ 48h</b></span>';
  try { new PerformanceObserver((l) => { const e = l.getEntries().pop(); if (e) setText("hL", `${(e.startTime / 1000).toFixed(2)}s`); }).observe({ type: "largest-contentful-paint", buffered: true }); } catch { /* not supported */ }
  const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" });
  const tick = () => setText("hT", fmt.format(new Date())); tick(); setInterval(tick, 15000);
  let frames = 0, t0 = performance.now(); const loop = (t) => { frames++; if (t - t0 > 1000) { setText("hF", Math.round((frames * 1000) / (t - t0))); frames = 0; t0 = t; } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}

// ---------- header tools: ⌘K command menu, What's new, light/dark toggle ----------
const TH = window.__spTheme;
function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (v == null || v === false) continue; if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k === "class") e.className = v; else e.setAttribute(k, v === true ? "" : v); }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k instanceof Node ? k : document.createTextNode(String(k)));
  return e;
}
const svgIcon = (d) => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.innerHTML = d; return s; };
const ICON = {
  bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  arrow: '<path d="M5 12h13M13 6l6 6-6 6"/>',
  ne: '<path d="M7 17 17 7M9 7h8v8"/>',
};
const ago = (d) => { const days = Math.max(0, Math.round((Date.now() - new Date(d + "T00:00:00").getTime()) / 864e5));
  return days < 1 ? "Today" : days < 7 ? `${days}d ago` : days < 60 ? `${Math.round(days / 7)}w ago` : `${Math.round(days / 30)}mo ago`; };
let openPanel = null;
function popover(btn, panel) {
  const close = () => { panel.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); if (openPanel === close) openPanel = null; };
  const open = () => { openPanel?.(); panel.classList.add("open"); btn.setAttribute("aria-expanded", "true"); openPanel = close; panel.querySelector("input, a, button")?.focus({ preventScroll: true }); };
  const api = { open, close };
  btn.addEventListener("click", (e) => { e.stopPropagation(); panel.classList.contains("open") ? api.close() : api.open(); });
  document.addEventListener("pointerdown", (e) => { if (panel.classList.contains("open") && !panel.contains(e.target) && !btn.contains(e.target)) api.close(); });
  return api;
}
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && openPanel) { openPanel(); } });

function headerTools(c) {
  const tools = $("#tools"), U = c.pagesUi; if (!tools) return;
  // light / dark toggle (tab pages only; the home page follows the admin settings)
  if (TH?.data.pageToggle) {
    const seg = el("div", { class: "seg", role: "radiogroup", "aria-label": "Theme" }, el("span", { class: "seg-bg", "aria-hidden": "true" }));
    const mk = (v, icon, label) => el("button", { type: "button", role: "radio", "data-v": v, "aria-label": `${label} theme`, title: `${label} theme`, onclick: () => { TH.choose(v); sync(); } }, svgIcon(icon));
    seg.append(mk("light", ICON.sun, "Light"), mk("dark", ICON.moon, "Dark"));
    const sync = () => { const cur = TH.choice === "system" ? (TH.theme.kind === "light" ? "light" : "dark") : TH.choice;
      $$("button", seg).forEach((b, i) => { const on = b.dataset.v === cur; b.setAttribute("aria-checked", String(on)); if (on) seg.style.setProperty("--seg-x", `${i * 100}%`); }); };
    sync(); TH.on(sync); tools.append(seg);
  }
  // what's new
  if (U.whatsNew && U.news.length) {
    const latest = U.news.map((n) => n.date).filter(Boolean).sort().pop() || "";
    let seen = ""; try { seen = localStorage.getItem("sp-news-seen") || ""; } catch { /* storage blocked */ }
    const btn = el("button", { type: "button", class: "tool", "aria-label": U.newsTitle, title: U.newsTitle, "aria-haspopup": "dialog", "aria-expanded": "false" }, svgIcon(ICON.bell));
    if (latest > seen) btn.append(el("i", { class: "badge", "aria-hidden": "true" }));
    const panel = el("div", { class: "sheet news", role: "dialog", "aria-label": U.newsTitle },
      el("p", { class: "mono sheet-h" }, U.newsTitle),
      el("ul", {}, U.news.map((n) => { const ext = /^https?:/i.test(n.url);
        const body = [el("span", { class: "news-meta" }, n.tag ? el("span", { class: "chip mono" }, n.tag) : null, n.date ? el("span", { class: "mono when" }, ago(n.date)) : null),
          el("span", { class: "news-title" }, n.title), n.summary ? el("span", { class: "news-sum" }, n.summary) : null];
        return el("li", {}, n.url ? el("a", { class: "news-item", href: n.url, target: ext ? "_blank" : null, rel: ext ? "noopener" : null }, el("span", { class: "news-body" }, body), el("span", { class: "circ", "aria-hidden": "true" }, svgIcon(ext ? ICON.ne : ICON.arrow)))
          : el("div", { class: "news-item" }, el("span", { class: "news-body" }, body))); })));
    popover(btn, panel);
    btn.addEventListener("click", () => { try { localStorage.setItem("sp-news-seen", latest); } catch { /* storage blocked */ } btn.querySelector(".badge")?.remove(); });
    tools.prepend(btn); document.body.append(panel);
  }
  // ⌘K command menu
  if (U.commandMenu) {
    const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    const kbtn = el("button", { type: "button", class: "cmdk", "aria-label": "Open command menu", title: `Command menu (${isMac ? "⌘" : "Ctrl"}+K)`, "aria-haspopup": "dialog", "aria-expanded": "false" }, isMac ? "⌘K" : "Ctrl K");
    $(".tabs").append(kbtn);
    const items = [
      ...[["Profile", "/", c.nav.profile], ["Website", "/website", c.nav.website], ["Get in touch", "/contact", c.nav.contact]].map(([, href, label]) => ({ group: "Pages", label, hint: href, run: () => (location.href = href) })),
      ...c.works.items.filter((w) => w.url).map((w) => ({ group: "Projects", label: w.title, hint: w.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""), run: () => window.open(w.url, "_blank", "noopener") })),
      { group: "Actions", label: `Visit ${c.websiteTab.word}`, hint: "↗", run: () => window.open(c.websiteTab.url, "_blank", "noopener") },
      { group: "Actions", label: "Copy email address", hint: c.contact.email, run: async () => { try { await navigator.clipboard.writeText(c.contact.email); flash("Email copied"); } catch { location.href = `mailto:${c.contact.email}`; } } },
      { group: "Actions", label: "Write a letter", hint: "/contact", run: () => (location.href = "/contact") },
      ...(TH?.data.pageToggle ? [["Light", "light"], ["Dark", "dark"], ["System", "system"]].map(([l, v]) => ({ group: "Theme", label: l, hint: "", run: () => { TH.choose(v); } })) : []),
    ];
    const input = el("input", { type: "text", placeholder: "Search anything", "aria-label": "Search", autocomplete: "off", spellcheck: "false" });
    const listBox = el("div", { class: "cmd-list", role: "listbox" });
    const panel = el("div", { class: "sheet cmd", role: "dialog", "aria-label": "Command menu" },
      el("label", { class: "cmd-search" }, svgIcon(ICON.search), input), listBox,
      el("p", { class: "mono cmd-foot" }, el("span", {}, el("kbd", {}, "↑↓"), " Navigate"), el("span", {}, el("kbd", {}, "↵"), " Select"), el("span", {}, el("kbd", {}, "esc"), " Close")));
    let shown = [], idx = 0;
    const draw = () => { const q = input.value.trim().toLowerCase(); shown = items.filter((i) => !q || `${i.group} ${i.label} ${i.hint}`.toLowerCase().includes(q)); idx = Math.min(idx, Math.max(0, shown.length - 1));
      const groups = [...new Set(shown.map((i) => i.group))];
      listBox.replaceChildren(...(shown.length ? groups.map((g) => el("div", { class: "cmd-group" }, el("p", { class: "mono sheet-h" }, g),
        shown.filter((i) => i.group === g).map((i) => { const k = shown.indexOf(i);
          return el("button", { type: "button", role: "option", class: "cmd-item", "aria-selected": String(k === idx), onmousemove: () => { if (idx !== k) { idx = k; draw(); } }, onclick: () => { pop.close(); i.run(); } },
            el("span", { class: "roll", "aria-hidden": "true" }, svgIcon(ICON.arrow), svgIcon(ICON.arrow)), el("span", { class: "cmd-label" }, i.label), el("span", { class: "mono cmd-hint" }, i.hint)); }))) : [el("p", { class: "cmd-empty" }, "No results")]));
      listBox.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" }); };
    input.addEventListener("input", () => { idx = 0; draw(); });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); idx = (idx + (e.key === "ArrowDown" ? 1 : -1) + shown.length) % Math.max(shown.length, 1); draw(); }
      if (e.key === "Enter" && shown[idx]) { e.preventDefault(); pop.close(); shown[idx].run(); } });
    const scrim = el("div", { class: "scrim", "aria-hidden": "true" });
    document.body.append(scrim, panel);
    const pop = popover(kbtn, panel);
    const baseOpen = pop.open; pop.open = () => { input.value = ""; idx = 0; draw(); baseOpen(); input.focus(); };
    document.addEventListener("keydown", (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); panel.classList.contains("open") ? pop.close() : pop.open(); } });
    new MutationObserver(() => { scrim.classList.toggle("open", panel.classList.contains("open")); kbtn.setAttribute("aria-expanded", String(panel.classList.contains("open"))); }).observe(panel, { attributes: true, attributeFilter: ["class"] });
    draw();
  }
}
// a small toast for copy actions
function flash(msg) { let t = $(".toast"); if (!t) { t = el("div", { class: "toast mono", role: "status" }); document.body.append(t); } t.textContent = msg; t.classList.add("show"); clearTimeout(flash.t); flash.t = setTimeout(() => t.classList.remove("show"), 1600); }

function navLabels(c) { const [p, w, k] = $$(".tabs a"); if (p) p.textContent = c.nav.profile; if (w) w.textContent = c.nav.website; if (k) k.textContent = c.nav.contact; }

// ---------- Website: the hanging pass ----------
function websitePage(c) {
  const W = c.websiteTab, pass = $("#pass");
  pass.href = W.url; pass.setAttribute("aria-label", `${W.word}: open ${W.url} in a new tab`);
  setText("passLabel", W.passLabel); setText("passYear", W.year); setText("passWord", W.word); setText("passSub", W.subtitle);
  setText("passFootL", W.footLeft); setText("passFootR", W.footRight); setText("passHint", W.hint);

  const rig = $("#rig"), swing = $("#swing"), stage = $("#stage");
  let L = 0; const layout = () => { L = Math.max(90, Math.min(250, innerHeight * 0.24)); rig.style.setProperty("--strap", `${L}px`); }; layout(); addEventListener("resize", layout);
  // state: th = whole rig angle about the top pivot, ph = card's own swing about the clasp, y = drop / stretch
  let th = reduced ? 0 : 0.42, thV = 0, ph = 0, phV = 0, y = reduced ? 0 : -(innerHeight + 500), yV = 0, t = 0;
  let drag = null, moved = false, mx = 0.5, last = performance.now();
  const pivot = () => ({ x: innerWidth / 2, y: -40 });
  pass.addEventListener("pointerdown", (e) => { if (e.button > 0) return; const P = pivot();
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, r0: Math.hypot(e.clientX - P.x, e.clientY - P.y) - y, off: Math.atan2(e.clientX - P.x, e.clientY - P.y) - th, lt: performance.now(), lth: th };
    moved = false; pass.setPointerCapture(e.pointerId); });
  pass.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) moved = true;
    const P = pivot(), now = performance.now(), a = Math.atan2(e.clientX - P.x, e.clientY - P.y) - drag.off;
    const next = Math.max(-1.25, Math.min(1.25, a)), dt = Math.max((now - drag.lt) / 1000, 1 / 240);
    thV = thV * 0.5 + ((next - drag.lth) / dt) * 0.5; th = next; drag.lt = now; drag.lth = next;
    y = Math.max(-40, Math.min(90, (Math.hypot(e.clientX - P.x, e.clientY - P.y) - drag.r0) * 0.55)); yV = 0;
  });
  const end = (e) => { if (drag && e.pointerId === drag.id) { drag = null; thV = Math.max(-8, Math.min(8, thV)); } };
  pass.addEventListener("pointerup", end); pass.addEventListener("pointercancel", end);
  pass.addEventListener("click", (e) => { if (moved) { e.preventDefault(); moved = false; } }); // a drag is not a click
  pass.addEventListener("dragstart", (e) => e.preventDefault());
  addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth; }, { passive: true });
  // a gentle nudge when the pointer brushes past the strap
  stage.addEventListener("pointermove", (e) => { if (!drag && Math.abs(e.movementX) > 2 && Math.abs(e.clientX - innerWidth / 2) < 60 && e.clientY < L) thV += e.movementX * 0.002; });

  const frame = (now) => {
    const dt = Math.min((now - last) / 1000, 1 / 30); last = now; t += dt;
    const thPrev = thV;
    if (!drag) {
      const wind = reduced ? 0 : Math.sin(t * 0.7) * 0.012 + Math.sin(t * 1.9) * 0.006;
      thV += (-9.5 * Math.sin(th) - 1.15 * thV + wind * 9) * dt; th += thV * dt;
      yV += (-70 * y - 10.5 * yV) * dt; y += yV * dt;
    }
    const thA = (thV - thPrev) / Math.max(dt, 1e-3);
    phV += (-26 * ph - 3.4 * phV - 0.55 * thA * (drag ? 0.4 : 1)) * dt; ph += phV * dt; ph = Math.max(-0.7, Math.min(0.7, ph));
    rig.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) rotate(${th.toFixed(4)}rad)`;
    swing.style.transform = `rotate(${ph.toFixed(4)}rad)`;
    const ry = Math.max(-28, Math.min(28, thV * 9 + (mx - 0.5) * 14)), rx = Math.max(-10, Math.min(10, -yV * 0.02 + phV * 3));
    pass.style.transform = `perspective(1000px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`;
    pass.style.setProperty("--sheen", (50 + ry * 3.2).toFixed(1));
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// ---------- Get in touch: the letter ----------
function contactPage(c) {
  const C = c.contactTab, form = $("#letter"), now = new Date();
  setText("lhName", C.name); setText("lhTitle", C.title); setText("lhMeta", [C.email, C.location].filter(Boolean).join(" · "));
  setText("date", day(now)); setText("dear", C.greeting); setText("signoff", C.signoff); setText("send", C.sendLabel);
  setText("tTitle", C.ticketTitle); setText("tSub", C.ticketSub);
  $("#from").placeholder = C.fromPlaceholder; $("#via").placeholder = C.viaPlaceholder; $("#message").placeholder = C.messagePlaceholder;
  // reply-by date: the given number of working days (Monday to Friday) from today
  const by = new Date(now); for (let n = C.replyDays; n > 0;) { by.setDate(by.getDate() + 1); if (by.getDay() % 6) n--; }
  setText("tReply", `${pad(by.getDate())} ${MONTHS[by.getMonth()]}`);
  // RE: one choice, shown as [X]
  let re = C.reasons[0] || "";
  const reBox = $("#re"); for (const r of C.reasons) { const b = Object.assign(document.createElement("button"), { type: "button", textContent: r });
    b.setAttribute("aria-pressed", String(r === re)); b.addEventListener("click", () => { re = r; $$("button", reBox).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); update(); }); reBox.append(b); }

  // signature pad
  const cv = $("#sig"), sigBox = cv.parentElement, ctx = cv.getContext("2d"); let strokes = [], cur = null;
  const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); redraw(); };
  function redraw(target = ctx, scale = 1) {
    const r = cv.getBoundingClientRect(); target.clearRect(0, 0, r.width * scale, r.height * scale); target.lineCap = target.lineJoin = "round"; target.strokeStyle = "#1d2b64";
    for (const s of strokes) for (let i = 1; i < s.length; i++) { const a = s[i - 1], b = s[i]; target.lineWidth = Math.max(0.9, 2.6 - b.v * 0.9) * scale;
      target.beginPath(); target.moveTo(a.x * scale, a.y * scale); target.lineTo(b.x * scale, b.y * scale); target.stroke(); }
  }
  const pt = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now(), v: 0 }; };
  cv.addEventListener("pointerdown", (e) => { if (form.classList.contains("sent")) return; cv.setPointerCapture(e.pointerId); cur = [pt(e)]; strokes.push(cur); });
  cv.addEventListener("pointermove", (e) => { if (!cur) return; const p = pt(e), a = cur[cur.length - 1]; p.v = Math.min(2, Math.hypot(p.x - a.x, p.y - a.y) / Math.max(p.t - a.t, 1));
    cur.push(p); ctx.lineCap = "round"; ctx.strokeStyle = "#1d2b64"; ctx.lineWidth = Math.max(0.9, 2.6 - p.v * 0.9); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(p.x, p.y); ctx.stroke(); });
  const stop = () => { if (cur) { cur = null; update(); } };
  cv.addEventListener("pointerup", stop); cv.addEventListener("pointercancel", stop);
  $("#sigClear").addEventListener("click", () => { strokes = []; redraw(); update(); });
  new ResizeObserver(size).observe(cv); size();
  const signed = () => strokes.some((s) => s.length > 3);
  const signature = () => { if (!signed()) return ""; const r = cv.getBoundingClientRect(), k = Math.min(1, 520 / r.width), o = document.createElement("canvas");
    o.width = Math.round(r.width * k); o.height = Math.round(r.height * k); redraw(o.getContext("2d"), k); return o.toDataURL("image/png"); };

  // ticket: status, file-under and a barcode that changes as the letter is written
  const bar = $("#barcode");
  function barcode(seed) { let h = 2166136261; for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) % 1000) / 1000; let x = 0, out = "";
    while (x < 218) { const w = 1 + Math.floor(rnd() * 3.2); out += `<rect x="${x}" y="0" width="${w}" height="30"/>`; x += w + 1 + Math.floor(rnd() * 2.4); }
    bar.innerHTML = out; }
  let state = "", sent = false;
  function update() {
    const f = $("#from").value.trim(), m = $("#message").value.trim(), n = $("#name").value.trim(), s = signed();
    const st = sent ? "Received" : s && n ? "Signed" : f || m || n || s ? "Being written" : "Blank";
    if (st !== state) { const dd = $("#tStatus"); dd.textContent = st; dd.classList.remove("flash"); void dd.offsetWidth; dd.classList.add("flash"); state = st; }
    setText("tFile", re || "——"); sigBox.classList.toggle("signed", s); $("#sigClear").hidden = !s || sent;
    if (!sent) { const nt = $("#note"); nt.classList.remove("err"); nt.textContent = `${C.note} · ${s ? "signed" : "not yet signed"}`; }
    barcode(`${re}|${f}|${m}|${n}|${strokes.length}`);
  }
  form.addEventListener("input", update); update();

  const fail = (msg, el) => { const nt = $("#note"); nt.textContent = msg; nt.classList.add("err"); if (el) { el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); el.focus?.(); } };
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); if (sent) return;
    const from = $("#from"), msg = $("#message"), name = $("#name");
    if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(from.value.trim())) return fail("Add an email address I can reply to", from.closest(".row"));
    if (msg.value.trim().length < 2) return fail("Write a few words first", msg);
    if (!name.value.trim()) return fail("Sign with your name", name);
    const btn = $("#send"); btn.disabled = true; btn.textContent = "Sending…"; setText("tStatus", "In transit");
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ re, from: from.value, via: $("#via").value, message: msg.value, name: name.value, signature: signature(), website: form.elements.website.value }) });
      const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || `Could not send (HTTP ${r.status})`);
      sent = true; const at = new Date(j.receivedAt || Date.now());
      setText("tJob", j.job); setText("tReceived", `${pad(at.getHours())}:${pad(at.getMinutes())} · ${pad(at.getDate())} ${MONTHS[at.getMonth()]}`);
      $("#ticket").classList.add("received"); form.classList.add("sent"); update();
      $$("input, textarea, .re button", form).forEach((x) => (x.disabled = true)); btn.hidden = true;
      setText("note", `${C.note} · sent`); const th = $("#thanks"); th.textContent = C.thanks; th.hidden = false;
    } catch (x) { btn.disabled = false; btn.textContent = C.sendLabel; update(); fail(x.message); }
  });
}

async function boot() {
  veil(); hud();
  let c = null; try { c = await (await fetch("/api/content", { cache: "no-cache" })).json(); } catch { /* keep the built-in text */ }
  if (!c) return;
  navLabels(c); headerTools(c);
  if (page === "website") websitePage(c);
  if (page === "contact") contactPage(c);
}
boot();
