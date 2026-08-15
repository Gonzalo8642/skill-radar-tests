// CDP verification for Skill Radar
import { writeFileSync } from "node:fs";

const CDP = "http://127.0.0.1:9333";
const APP = "http://localhost:8931?v=" + Date.now();
const OUT = "/Users/gp/projects/ai/skill-radar-tests/skill-radar-qwen38-qwencli/.verify";

// --- same algorithm as app.js ---
function encodeState(s) {
  const bytes = new TextEncoder().encode(JSON.stringify(s));
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

const results = {};

async function findPageTarget() {
  for (let i = 0; i < 20; i++) {
    const res = await fetch(`${CDP}/json`);
    const targets = await res.json();
    const page =
      targets.find((t) => t.type === "page" && t.url.includes("8931")) ||
      targets.find((t) => t.type === "page");
    if (page) return page;
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("no page target found");
}

class Cdp {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve);
      this.ws.addEventListener("error", () => reject(new Error("ws error")));
    });
    this.ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
      } else if (msg.method) {
        (this.listeners.get(msg.method) || []).forEach((fn) => fn(msg.params));
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }
  async eval(expression) {
    const r = await this.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error("page exception: " + JSON.stringify(r.exceptionDetails));
    return r.result.value;
  }
  async shot(file) {
    const r = await this.send("Page.captureScreenshot", { format: "png" });
    writeFileSync(file, Buffer.from(r.data, "base64"));
  }
  async navigate(url) {
    const loaded = new Promise((resolve) => this.on("Page.loadEventFired", resolve));
    await this.send("Page.navigate", { url });
    await Promise.race([loaded, new Promise((r) => setTimeout(r, 8000))]);
    await new Promise((r) => setTimeout(r, 400));
  }
}

const target = await findPageTarget();
const cdp = new Cdp(target.webSocketDebuggerUrl);
await cdp.ready;
await cdp.send("Page.enable");
await cdp.send("Runtime.enable");
await cdp.send("Emulation.clearDeviceMetricsOverride");

// ---------- 1. desktop editor ----------
await cdp.navigate(APP);
results.desktop_editor = await cdp.eval(`JSON.stringify({
  hashPresent: location.hash.startsWith('#d='),
  hashLen: location.hash.length,
  editorVisible: !document.querySelector('#editor-view').hidden,
  cardVisible: !document.querySelector('#card-view').hidden,
  skillRows: document.querySelectorAll('.skill-row').length,
  radarData: document.querySelectorAll('#preview-stage .radar__data').length,
  radarLabels: [...document.querySelectorAll('#preview-stage .radar__label')].map(t=>t.textContent),
  skillLines: document.querySelectorAll('#preview-stage .skill-line').length,
  name: document.querySelector('#f-name').value,
  serial: document.querySelector('#preview-stage .card__serial')?.textContent,
  footer: document.querySelector('#preview-stage .card__footer')?.textContent.trim()
})`);
await cdp.shot(`${OUT}/desktop-editor.png`);

// ---------- 2. mobile editor ----------
await cdp.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await new Promise((r) => setTimeout(r, 300));
results.mobile_editor = await cdp.eval(`JSON.stringify({
  editorVisible: !document.querySelector('#editor-view').hidden,
  horizontalScroll: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  docScrollW: document.documentElement.scrollWidth,
  clientW: document.documentElement.clientWidth,
  cardW: Math.round(document.querySelector('#preview-stage .card')?.getBoundingClientRect().width || 0),
  rowGrid: getComputedStyle(document.querySelector('.skill-row')).gridTemplateColumns.split(' ').length
})`);
await cdp.shot(`${OUT}/mobile-editor.png`);

// ---------- 3. share link round-trip (unicode + ember theme) ----------
const shareData = { v: 1, n: "Zoë Müller ☃", t: "Développeur Full-Stack", th: "ember", s: [["JavaScript", 9], ["Ünïcödé", 7], ["日本語", 10], ["Design", 6], ["Git", 8]] };
const shareUrl = `${APP}/#d=${encodeState(shareData)}`;
results.share_url = shareUrl.slice(0, 80) + "...";
await cdp.navigate(shareUrl);
results.card_view = await cdp.eval(`JSON.stringify({
  cardVisible: !document.querySelector('#card-view').hidden,
  editorVisible: !document.querySelector('#editor-view').hidden,
  name: document.querySelector('#card-stage .card__name')?.textContent,
  title: document.querySelector('#card-stage .card__title')?.textContent,
  skills: [...document.querySelectorAll('#card-stage .skill-line__name')].map(e=>e.textContent),
  values: [...document.querySelectorAll('#card-stage .skill-line__val')].map(e=>e.textContent),
  serial: document.querySelector('#card-stage .card__serial')?.textContent,
  themeVar: getComputedStyle(document.querySelector('#card-stage .card')).getPropertyValue('--c1').trim(),
  radarLabels: [...document.querySelectorAll('#card-stage .radar__label')].map(t=>t.textContent)
})`);
await cdp.shot(`${OUT}/mobile-card.png`);

// ---------- 4. edit flow from card view ----------
await cdp.eval(`document.querySelector('#btn-edit-card').click()`);
await new Promise((r) => setTimeout(r, 200));
results.edit_flow = await cdp.eval(`JSON.stringify({
  editorVisible: !document.querySelector('#editor-view').hidden,
  nameRestored: document.querySelector('#f-name').value,
  rows: document.querySelectorAll('.skill-row').length,
  firstSkill: document.querySelector('.skill-name')?.value,
  themePressed: [...document.querySelectorAll('.swatch')].find(b=>b.getAttribute('aria-pressed')==='true')?.dataset.theme
})`);

// ---------- 5. desktop card view ----------
await cdp.send("Emulation.clearDeviceMetricsOverride");
await cdp.navigate(shareUrl);
results.desktop_card = await cdp.eval(`JSON.stringify({
  cardVisible: !document.querySelector('#card-view').hidden,
  cardW: Math.round(document.querySelector('#card-stage .card')?.getBoundingClientRect().width || 0)
})`);
await cdp.shot(`${OUT}/desktop-card.png`);

console.log(JSON.stringify(results, null, 2));
cdp.ws.close();
process.exit(0);
