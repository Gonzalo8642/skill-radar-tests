// Edge-case checks: 12 skills, 1 skill, 0 skills
import { writeFileSync } from "node:fs";

const CDP = "http://127.0.0.1:9333";
const APP = "http://localhost:8931?v=" + Date.now();
const OUT = "/Users/gp/projects/ai/skill-radar-tests/skill-radar-qwen38-qwencli/.verify";

function encodeState(s) {
  const bytes = new TextEncoder().encode(JSON.stringify(s));
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function findPageTarget() {
  for (let i = 0; i < 20; i++) {
    const res = await fetch(`${CDP}/json`);
    const targets = await res.json();
    const page = targets.find((t) => t.type === "page");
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
await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 900, deviceScaleFactor: 1, mobile: false });

const results = {};

// 12 skills
const s12 = { v: 1, n: "Max Skills", t: "Twelve of them", th: "aurora", s: Array.from({ length: 12 }, (_, i) => ["Skill " + (i + 1), (i % 10) + 1]) };
await cdp.navigate(`${APP}/#d=${encodeState(s12)}`);
results.twelve = await cdp.eval(`(() => {
  const inner = document.querySelector('#card-stage .card__inner');
  const skills = document.querySelector('#card-stage .card__skills');
  const line = document.querySelector('#card-stage .skill-line');
  const chart = document.querySelector('#card-stage .card__chart');
  const r = inner.getBoundingClientRect();
  return JSON.stringify({
    aspectOk: Math.abs(r.height / r.width - 7 / 5) < 0.02,
    skillsOverflow: skills.scrollHeight > skills.clientHeight + 2,
    skillsClientH: skills.clientHeight,
    skillsScrollH: skills.scrollHeight,
    lineH: Math.round(line.getBoundingClientRect().height * 10) / 10,
    chartH: Math.round(chart.getBoundingClientRect().height),
    labels: document.querySelectorAll('#card-stage .radar__label').length
  });
})()`);
await cdp.shot(`${OUT}/edge-12skills.png`);

// 1 skill
const s1 = { v: 1, n: "Solo", t: "One trick", th: "royal", s: [["Chess", 8]] };
await cdp.navigate(`${APP}/#d=${encodeState(s1)}`);
results.one = await cdp.eval(`JSON.stringify({
  dataTag: document.querySelector('#card-stage .radar__data')?.tagName,
  dotCount: document.querySelectorAll('#card-stage .radar__dot').length,
  label: document.querySelector('#card-stage .radar__label')?.textContent
})`);
await cdp.shot(`${OUT}/edge-1skill.png`);

// 0 skills
const s0 = { v: 1, n: "Blank", t: "", th: "holo", s: [] };
await cdp.navigate(`${APP}/#d=${encodeState(s0)}`);
results.zero = await cdp.eval(`JSON.stringify({
  emptyMsg: document.querySelector('#card-stage .card__empty')?.textContent,
  footer: document.querySelector('#card-stage .card__footer')?.textContent.trim().replace(/\\s+/g,' ')
})`);
await cdp.shot(`${OUT}/edge-0skills.png`);

// console errors check on a fresh load
const errors = [];
cdp.on("Runtime.exceptionThrown", (p) => errors.push(p.exceptionDetails.text));
await cdp.navigate(APP);
await new Promise((r) => setTimeout(r, 600));
results.jsErrors = errors;

console.log(JSON.stringify(results, null, 2));
cdp.ws.close();
process.exit(0);
