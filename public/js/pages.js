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
  el.innerHTML = '<span>GST :: <b id="hT">--:--</b></span><span>FPS :: <b id="hF">--</b></span><span>Status :: <b>Available</b></span><span>Reply :: <b>≤ 48h</b></span>';
  const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" });
  const tick = () => setText("hT", fmt.format(new Date())); tick(); setInterval(tick, 15000);
  let frames = 0, t0 = performance.now(); const loop = (t) => { frames++; if (t - t0 > 1000) { setText("hF", Math.round((frames * 1000) / (t - t0))); frames = 0; t0 = t; } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}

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
  navLabels(c);
  if (page === "website") websitePage(c);
  if (page === "contact") contactPage(c);
}
boot();
