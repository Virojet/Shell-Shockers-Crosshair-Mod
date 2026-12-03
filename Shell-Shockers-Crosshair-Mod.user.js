// ==UserScript==
// @name         Shell Shockers Crosshair Mod
// @namespace    https://github.com/Virojet/Shell-Shockers-Crosshair-Mod
// @version      1.0.5
// @description  In-game Crosshair Customizer for Shell Shockers: arms, center dot/plus/static cross, outlines, live preview, saved profiles & gallery, undo/redo, and X- / SSB- / Valorant code import & export.
// @author       Virojet
// @license      MIT
// @homepageURL  https://github.com/Virojet/Shell-Shockers-Crosshair-Mod
// @supportURL   https://github.com/Virojet/Shell-Shockers-Crosshair-Mod/issues
// @icon         https://raw.githubusercontent.com/Virojet/Shell-Shockers-Crosshair-Mod/main/icon.svg
// @updateURL    https://raw.githubusercontent.com/Virojet/Shell-Shockers-Crosshair-Mod/main/Shell-Shockers-Crosshair-Mod.meta.js
// @downloadURL  https://raw.githubusercontent.com/Virojet/Shell-Shockers-Crosshair-Mod/main/Shell-Shockers-Crosshair-Mod.user.js
// @match        *://*.shellshock.io/*
// @match        *://*.algebra.best/*
// @match        *://*.algebra.vip/*
// @match        *://*.biologyclass.club/*
// @match        *://*.deadlyegg.com/*
// @match        *://*.deathegg.world/*
// @match        *://*.eggboy.club/*
// @match        *://*.eggboy.xyz/*
// @match        *://*.eggcombat.com/*
// @match        *://*.egg.dance/*
// @match        *://*.eggfacts.fun/*
// @match        *://*.egghead.institute/*
// @match        *://*.eggisthenewblack.com/*
// @match        *://*.eggsarecool.com/*
// @match        *://*.geometry.best/*
// @match        *://*.geometry.monster/*
// @match        *://*.geometry.pw/*
// @match        *://*.geometry.report/*
// @match        *://*.hardboiled.life/*
// @match        *://*.hardshell.life/*
// @match        *://*.humanorganising.org/*
// @match        *://*.mathactivity.xyz/*
// @match        *://*.mathactivity.club/*
// @match        *://*.mathdrills.info/*
// @match        *://*.mathdrills.life/*
// @match        *://*.mathfun.rocks/*
// @match        *://*.mathgames.world/*
// @match        *://*.math.international/*
// @match        *://*.mathlete.fun/*
// @match        *://*.mathlete.pro/*
// @match        *://*.overeasy.club/*
// @match        *://*.risenegg.com/*
// @match        *://*.scrambled.tech/*
// @match        *://*.scrambled.today/*
// @match        *://*.scrambled.us/*
// @match        *://*.scrambled.world/*
// @match        *://*.shellshockers.club/*
// @match        *://*.shellshockers.life/*
// @match        *://*.shellshockers.site/*
// @match        *://*.shellshockers.us/*
// @match        *://*.shellshockers.world/*
// @match        *://*.shellshockers.xyz/*
// @match        *://*.shellsocks.com/*
// @match        *://*.softboiled.club/*
// @match        *://*.urbanegger.com/*
// @match        *://*.violentegg.club/*
// @match        *://*.violentegg.fun/*
// @match        *://*.yolk.best/*
// @match        *://*.yolk.life/*
// @match        *://*.yolk.rocks/*
// @match        *://*.yolk.tech/*
// @match        *://*.yolk.quest/*
// @match        *://*.yolk.today/*
// @match        *://*.zygote.cafe/*
// @match        *://*.shellshockers.best/*
// @match        *://*.eggboy.me/*
// @match        *://*.algebra.monster/*
// @match        *://*.combateggs.com/*
// @match        *://*.deathegg.life/*
// @match        *://*.eggbattle.com/*
// @match        *://*.egggames.best/*
// @match        *://*.eggshock.com/*
// @match        *://*.eggshock.me/*
// @match        *://*.eggshock.net/*
// @match        *://*.eggshooter.best/*
// @match        *://*.eggshooter.com/*
// @match        *://*.eggwarfare.com/*
// @match        *://*.eggwars.io/*
// @match        *://*.scrambled.best/*
// @match        *://*.shellgame.me/*
// @match        *://*.shellplay.live/*
// @match        *://*.shellshock.guru/*
// @match        *://*.shellshockers.ca/*
// @match        *://*.shellshockers.today/*
// @match        *://*.shellshockers.website/*
// @match        *://*.shellshockers.wiki/*
// @match        *://*.yolk.monster/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

/*
 * Shell Shockers Crosshair Mod
 * ----------------------------
 * Better HUD's Crosshair Customizer as its own userscript.
 *
 * Shares the same ch2-* localStorage keys as Shell Shockers Better HUD so your active crosshair,
 * saved profiles, and profile order carry over either way. If Better HUD is running, this script
 * steps aside automatically so the two never conflict.
 */
(function () {
  "use strict";

  const VERSION = "1.0.5";
  const pageWin = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;
  if (pageWin.__ssCrosshairModLoaded) return;
  pageWin.__ssCrosshairModLoaded = VERSION;

  const betterHud = () => Boolean(pageWin.SSB_VERSION || pageWin.__ssbSettings || pageWin.__ssbOpenHistory);
  if (betterHud()) return;

  const SSB_DISCORD = "https://discord.gg/8naPZgzhrK";
  const SSB_YOUTUBE = "https://www.youtube.com/@subtovirojet?sub_confirmation=1";
  const sschErr = function () {};
  let active = false;
  let sschChPaint = null, sschChRebuild = null, sschRenderMini = null, sschShotgunDot = null, sschRequestLayout = null;
  let sschRszT = 0, sschYP = 0, sschVLockHook = 0, sschSpecCount = 0;
  let sschGalleryActive = false, sschToggleGallery = null, sschGalleryDirty = false, sschUpdateGallery = null;
  let sschModObs = null, sschModObsT = 0, sschSgObs = null, sschBootedScale = false, sschScaleCtrl = null;

  function ef(id) {
    try {
      const b = pageWin.BAWK || window.BAWK;
      if (!b || typeof b.play !== "function") return;
      if (b.sounds && !b.sounds[id]) return;
      const ctx = b.audioCtx || b.ctx;
      if (ctx && (ctx.state === "suspended" || ctx.state === "interrupted")) {
        const at = performance.now();
        let p = null;
        if (typeof b.resume === "function") {
          try { p = b.resume(); } catch (e) {}
        }
        if (typeof ctx.resume === "function") {
          try {
            const p2 = ctx.resume();
            if (!p) p = p2;
            else if (p2) p = Promise.all([Promise.resolve(p), Promise.resolve(p2)]);
          } catch (e) {}
        }
        Promise.resolve(p).then(() => {
          if (!active) return;
          if (ctx.state === "running" && performance.now() - at <= 400) {
            try { b.play(id); } catch (e) {}
          }
        }).catch(() => {});
        return;
      }
      b.play(id);
    } catch (e) {}
  }

  // ---- Shared CSS Tokens & Boolean Sanitizer ----
  function ensureTokens() {
if (!active || document.getElementById("ssch-tokens")) return;
var s = document.createElement("style");
s.id = "ssch-tokens";
s.textContent = ":root{" +
"--ssb-ink:#0C576F;--ssb-blue:#0E7697;--ssb-blue-hi:#2db8d4;--ssb-blue-shadow:#1b7385;--ssb-panel:#8ED9E8;" +
"--ssb-orange:#FF981F;--ssb-yolk:#ff9800;--ssb-yolk-hi:#e68a00;--ssb-yolk-shadow:#d35400;" +
"--ssb-red:#d82727;--ssb-red-hi:#ec4343;--ssb-red-shadow:#901414;--ssb-red-shadow-hi:#ab1b1b;" +
"--ssb-muted:#216a80;--ssb-deep:#0d3d4f;--ssb-line:#b0d8e8;" +
"--ssb-card:#b5e8f7;--ssb-card-hi:#cbf2fc;--ssb-card-shadow:#80b8c8;--ssb-card-shadow-hi:#99cddc;" +
"--ssb-accent:#0E7697;--ssb-focus:#a34d00;--ssb-radius:8px;--ssb-gap:12px;" +
"--ssb-surface:oklab(from var(--ssb-panel) calc(l + 0.06 + clamp(0, (l - 0.5) * 100, 1) * (1 - l)) calc(a * clamp(0, (0.5 - l) * 100, 1)) calc(b * clamp(0, (0.5 - l) * 100, 1)));" +
"--ssb-surface-hi:oklab(from var(--ssb-panel) calc(l + 0.11 + clamp(0, (l - 0.5) * 100, 1) * (0.985 - l)) calc(a * (0.14 + 0.86 * clamp(0, (0.5 - l) * 100, 1))) calc(b * (0.14 + 0.86 * clamp(0, (0.5 - l) * 100, 1))));" +
"--ssb-surface-soft:oklab(from var(--ssb-panel) calc(l + 0.05 + clamp(0, (l - 0.5) * 100, 1) * (1 - l)) calc(a * clamp(0, (0.5 - l) * 100, 1)) calc(b * clamp(0, (0.5 - l) * 100, 1)) / 0.9);" +
"--ssb-surface-tint:oklab(from var(--ssb-panel) calc(l + 0.05 + clamp(0, (l - 0.5) * 100, 1) * (1 - l)) calc(a * clamp(0, (0.5 - l) * 100, 1)) calc(b * clamp(0, (0.5 - l) * 100, 1)) / calc(0.54 + 0.36 * clamp(0, (0.5 - l) * 100, 1)));" +
"--ssb-glass:oklab(from var(--ssb-panel) calc(l + 0.05 + clamp(0, (l - 0.5) * 100, 1) * (1 - l)) calc(a * clamp(0, (0.5 - l) * 100, 1)) calc(b * clamp(0, (0.5 - l) * 100, 1)) / calc(0.24 + 0.54 * clamp(0, (0.5 - l) * 100, 1)));" +
"--ssb-glass-hi:oklab(from var(--ssb-panel) calc(l + 0.10 + clamp(0, (l - 0.5) * 100, 1) * (1 - l)) calc(a * clamp(0, (0.5 - l) * 100, 1)) calc(b * clamp(0, (0.5 - l) * 100, 1)) / calc(0.42 + 0.44 * clamp(0, (0.5 - l) * 100, 1)));" +
"--ssb-glass-edge:oklab(from var(--ssb-panel) calc(0.62 + clamp(0, (l - 0.5) * 100, 1) * 0.38) calc(a * clamp(0, (0.5 - l) * 100, 1)) calc(b * clamp(0, (0.5 - l) * 100, 1)) / calc(0.22 + 0.28 * clamp(0, (0.5 - l) * 100, 1)));" +
"--ssb-code-bg:oklab(from var(--ssb-panel) calc(max(0.12, l - 0.06) + clamp(0, (l - 0.5) * 100, 1) * (1 - max(0.12, l - 0.06))) calc(a * clamp(0, (0.5 - l) * 100, 1)) calc(b * clamp(0, (0.5 - l) * 100, 1)) / 0.75);" +
"--ssb-foot-bg:oklab(from var(--ssb-panel) clamp(0, (l - 0.5) * 100, 1) 0 0 / 0.18);" +
"--ssb-head-bg:oklab(from var(--ssb-panel) max(0.16, calc(l - 0.06 - clamp(0, (l - 0.5) * 100, 1) * 0.16)) calc(a * (1 + clamp(0, (l - 0.5) * 100, 1) * 0.28)) calc(b * (1 + clamp(0, (l - 0.5) * 100, 1) * 0.5)));" +
"--ssb-head-kicker:oklab(from var(--ssb-panel) 0.93 calc(a * 0.7) calc(b * 0.7));" +
"--ssb-btn-primary:oklab(from var(--ssb-panel) max(0.24, calc(l - 0.02 - clamp(0, (l - 0.5) * 100, 1) * 0.29)) calc(a * (1 + clamp(0, (l - 0.5) * 100, 1) * 0.08)) calc(b * (1 + clamp(0, (l - 0.5) * 100, 1) * 0.35)));" +
"--ssb-dialog-bg:linear-gradient(var(--ssb-head-bg),color-mix(in srgb,var(--ssb-head-bg) 35%,var(--ssb-panel)) 45%,var(--ssb-panel));" +
"--ssb-dlg-shadow:color-mix(in srgb,var(--ssb-head-bg) 90%,transparent);}";
(document.head || document.documentElement).appendChild(s);
}
! function() {
try {
["ch2-enabled", "ch2-hideCrosshair", "ch2-hideDot", "ch2-hideDotShotgun", "ch2-dotRound", "ch2-staticOutlineEnabled", "ch2-armOutlineEnabled", "ch2-dotOutlineEnabled"].forEach(function(k) {
var v = localStorage.getItem(k);
if (v !== null && v !== "true" && v !== "false") localStorage.removeItem(k);
});
} catch (e) {
sschErr("boot#1", e)
}
}();

  // ---- Menu Poll Scheduler & Dialog / Toast UI ----
  const sschMenuPoll = (function() {
var jobs = new Map(),
timer = null;
function gate() {
return (!active || document.hidden) ? 0 : document.pointerLockElement ? 1 : 2;
}
function runnable(job, g) {
return g === 2 || (g === 1 && job.inMatch);
}
function stop() {
if (timer !== null) clearTimeout(timer);
timer = null;
}
function run() {
timer = null;
if (!active) return;
var now = performance.now(),
g = gate();
jobs.forEach(function(job, fn) {
if (job.due > now + 1 || !runnable(job, g)) return;
job.due = (Math.round(now / job.period) + 1) * job.period;
try {
fn();
} catch (e) {
console.warn("[Crosshair Mod] Scheduled task failed", e);
}
});
schedule();
}
function schedule() {
stop();
if (!active) return;
var due = Infinity,
g = gate();
jobs.forEach(function(job) {
if (job.due < due && runnable(job, g)) due = job.due;
});
if (due !== Infinity) timer = setTimeout(run, Math.max(0, Math.ceil(due - performance.now())));
}
function reconcile() {
if (!active) { stop(); return; }
jobs.forEach(function(job) {
job.due = 0;
});
schedule();
}
document.addEventListener("visibilitychange", reconcile);
document.addEventListener("pointerlockchange", reconcile);
document.addEventListener("ssch:settings-change", reconcile);
window.addEventListener("pageshow", reconcile);
window.addEventListener("pagehide", stop);
function register(fn, period, opts) {
if (!jobs.has(fn)) jobs.set(fn, {
period: Math.max(100, period || 1400),
due: 0,
inMatch: !!(opts && opts.inMatch)
});
schedule();
return function() {
jobs.delete(fn);
schedule();
};
}
register.reconcile = reconcile;
register.stop = stop;
return register;
})();
  const sschUI = (function() {
var CSS = `#ssch-dialog-overlay { position:fixed; inset:0; z-index:2147483647; display:flex; align-items:center; justify-content:center; padding:18px; box-sizing:border-box; background:rgba(7,39,52,0.55); backdrop-filter:blur(2px); font-family:"Nunito",system-ui,sans-serif; }
#ssch-dialog-panel { width:min(470px,100%); box-sizing:border-box; padding:16px 22px 20px; border:4px solid var(--ssb-ink); border-radius:10.5px; background:var(--ssb-dialog-bg,linear-gradient(#1192bc,#3ea2c7 30%,#5bb2d2 55%,#75c3de 78%,#8dd3ea)); box-shadow:0 18px 42px rgba(0,0,0,0.36); text-align:center; animation:ssb-pop-in 0.14s ease; }
#ssch-dialog-panel * { box-sizing:border-box; font-size:inherit; letter-spacing:normal; }
#ssch-dialog-panel .ssb-dlg-title { margin:0 0 12px; font-family:"Sigmar One",sans-serif; font-weight:normal; font-size:26px; line-height:1.15; color:#fff; text-transform:uppercase; text-shadow:var(--ssb-dlg-shadow,rgba(11,147,189,0.9)) 3px 3px 0; }
#ssch-dialog-panel .ssb-dlg-text { margin:0 0 14px; font-size:16px; font-weight:800; line-height:1.35; color:#fff; text-shadow:rgba(0,0,0,0.3) 1px 1px 0; white-space:pre-line; overflow-wrap:anywhere; }
#ssch-dialog-panel .ssb-dlg-input { display:block; width:100%; height:42px; margin:0; padding:0 12px; border:3px solid var(--ssb-ink); border-radius:8px; background:var(--ssb-surface,#fff); color:var(--ssb-ink); font-family:"Nunito",system-ui,sans-serif; font-size:17px; font-weight:800; text-align:left; outline:none; }
#ssch-dialog-panel .ssb-dlg-input:focus { border-color:var(--ssb-orange); }
#ssch-dialog-panel .ssb-dlg-input[readonly] { font-family:Consolas,"Courier New",monospace; font-size:15px; font-weight:700; }
#ssch-dialog-panel .ssb-dlg-err:not(:empty) { display:inline-block; margin-top:8px; padding:4px 10px; border-radius:6px; background:#e81616; color:#fff; font-size:14px; font-weight:800; box-shadow:inset 0 -2px 0 rgba(0,0,0,0.18); }
#ssch-dialog-panel .ssb-dlg-foot { display:flex; flex-wrap:wrap; justify-content:center; gap:12px; margin-top:18px; }
#ssch-dialog-panel .ssb-dlg-btn { min-width:120px; height:44px; margin:0; padding:0 20px; border:4px solid var(--b); border-radius:8.4px; background:var(--c); color:#fff; font-family:"Nunito",system-ui,sans-serif; font-size:18px; font-weight:800; cursor:pointer; text-shadow:rgba(0,0,0,0.3) 2px 2px 0; box-shadow:rgba(11,147,189,0.5) 3.4px 3.4px 0 0, var(--i1) -2.1px -3.2px 2.1px 0 inset, var(--i2) 0 3.2px 4.2px 0 inset; transition:filter 0.1s, transform 0.1s; }
#ssch-dialog-panel .ssb-dlg-btn:hover { filter:brightness(1.08); }
#ssch-dialog-panel .ssb-dlg-btn:active { transform:translateY(2px); }
#ssch-dialog-panel .ssb-dlg-btn:focus-visible { outline:3px solid #fff; outline-offset:2px; }
#ssch-dialog-panel .ssb-dlg-btn:disabled { opacity:0.7; cursor:default; filter:none; transform:none; }
#ssch-dialog-panel .ssb-dlg-green { --c:#13ba65; --b:#046306; --i1:#0e8c4c; --i2:#87ddbb; }
#ssch-dialog-panel .ssb-dlg-red { --c:#e81616; --b:#881a1a; --i1:#d11414; --i2:#e29092; }
#ssch-dialog-panel .ssb-dlg-yolk { --c:#f79520; --b:#924e0c; --i1:#d97611; --i2:#f1c59a; }
#ssch-dialog-panel .ssb-dlg-facts span { margin:0; text-align:right; }
#ssch-toast-stack { position:fixed; top:14px; left:0; right:0; z-index:2147483647; display:flex; flex-direction:column; align-items:center; gap:8px; pointer-events:none; font-family:"Nunito",system-ui,sans-serif; }
#ssch-toast-stack * { font-size:inherit; letter-spacing:normal; }
#ssch-toast-stack .ssb-toast { pointer-events:auto; cursor:pointer; max-width:min(540px,92vw); box-sizing:border-box; padding:10px 16px; border:3px solid var(--ssb-blue); border-radius:10px; background:var(--ssb-panel); color:var(--ssb-ink); font-size:15px; font-weight:800; line-height:1.3; text-align:center; white-space:pre-line; box-shadow:0 8px 22px rgba(0,0,0,0.3); animation:ssb-toast-in 0.16s ease; transition:opacity 0.2s; }
#ssch-toast-stack .ssb-toast-success .ssb-toast-text::before { content:"\\2713"; display:inline-block; width:20px; height:20px; margin-right:8px; border-radius:50%; background:#13ba65; color:#fff; font-size:13px; line-height:20px; text-align:center; vertical-align:1px; }
#ssch-toast-stack .ssb-toast-error { background:#ffe1e1; border-color:var(--ssb-red); color:#8a1414; }
#ssch-toast-stack .ssb-toast-code { margin-top:6px; padding:5px 8px; border-radius:6px; background:var(--ssb-code-bg,rgba(255,255,255,0.75)); font-family:Consolas,"Courier New",monospace; font-size:13px; font-weight:700; white-space:normal; overflow-wrap:anywhere; user-select:text; cursor:text; }
#ssch-toast-stack .ssb-toast-out { opacity:0; }.ssb-new-pill { display:inline-block; margin-left:8px; padding:0; background:none; color:#e8590c; font-family:"Nunito",system-ui,sans-serif; font-size:11px; font-weight:900; font-style:italic; letter-spacing:0.6px; line-height:1; vertical-align:super; pointer-events:none; cursor:default; flex-shrink:0; }
@keyframes ssb-pop-in { from { opacity:0; transform:scale(0.96); } to { opacity:1; transform:none; } }
@keyframes ssb-toast-in { from { opacity:0; transform:translateY(-8px); } to { opacity:1; transform:none; } }
`;
function ensureCss() {
if (document.getElementById("ssch-ui-style")) return;
var s = document.createElement("style");
s.id = "ssch-ui-style";
s.textContent = CSS;
(document.head || document.documentElement).appendChild(s);
}
function sound(name) {
try {
ef(name);
} catch (e) {
sschErr("ui#1", e)
}
}
function node(tag, cls, text) {
var e = document.createElement(tag);
if (cls) e.className = cls;
if (text != null) e.textContent = text;
return e;
}
var stack = null;
function toast(text, o) {
o = o || {};
if (!document.body) return null;
ensureCss();
if (!stack) {
stack = node("div");
stack.id = "ssch-toast-stack";
stack.setAttribute("role", "status");
stack.setAttribute("aria-live", "polite");
stack.setAttribute("aria-relevant", "additions text");
}
document.body.appendChild(stack);
var t = node("div", "ssb-toast" + (o.type ? " ssb-toast-" + o.type : ""));
t.appendChild(node("div", "ssb-toast-text", text));
if (o.code) t.appendChild(node("div", "ssb-toast-code", o.code));
var gone = false;
function close() {
if (gone) return;
gone = true;
t.classList.add("ssb-toast-out");
setTimeout(function() {
t.remove();
}, 220);
}
t.addEventListener("click", function(e) {
if (!e.target.closest(".ssb-toast-code")) close();
});
stack.appendChild(t);
while (stack.children.length > 4) stack.firstElementChild.remove();
setTimeout(close, o.ms || (o.type === "error" ? 6500 : o.code ? 6000 : 3200));
return t;
}
function sschEatKeyUp(key) {
var k = String(key).toLowerCase(),
tm = setTimeout(done, 1500);
function f(e) {
if (String(e.key).toLowerCase() === k) {
e.preventDefault();
e.stopImmediatePropagation();
done();
}
}
function done() {
window.removeEventListener("keyup", f, true);
clearTimeout(tm);
}
window.addEventListener("keyup", f, true);
};
var current = null;
function dialog(o) {
return new Promise(function(resolve) {
if (!document.body || document.pointerLockElement) {
resolve(o.cancel);
return;
}
if (current) current(current.cancelValue);
ensureCss();
var prevFocus = document.activeElement;
var ov = node("div");
ov.id = "ssch-dialog-overlay";
var panel = node("div");
panel.id = "ssch-dialog-panel";
if (o.wide) panel.className = "ssb-dlg-wide";
panel.setAttribute("role", "dialog");
panel.setAttribute("aria-modal", "true");
panel.setAttribute("aria-label", o.title || "Better HUD");
panel.appendChild(node("h2", "ssb-dlg-title", o.title || "Better HUD"));
if (o.text) panel.appendChild(node("p", "ssb-dlg-text", o.text));
if (o.body) panel.appendChild(o.body);
var input = null,
err = null;
if (o.input) {
input = node("input", "ssb-dlg-input");
input.type = "text";
input.setAttribute("aria-label", o.input.label || o.title || "Code");
input.setAttribute("aria-describedby", "ssch-dialog-error");
input.spellcheck = false;
input.autocomplete = "off";
input.value = o.input.value == null ? "" : String(o.input.value);
if (o.input.placeholder) input.placeholder = o.input.placeholder;
if (o.input.readOnly) input.readOnly = true;
if (o.input.maxLength) input.maxLength = o.input.maxLength;
panel.appendChild(input);
err = node("div", "ssb-dlg-err");
err.id = "ssch-dialog-error";
err.setAttribute("role", "alert");
panel.appendChild(err);
input.addEventListener("input", function() {
err.textContent = "";
input.removeAttribute("aria-invalid");
});
}
var foot = node("div", "ssb-dlg-foot"),
primary = null;
(o.buttons || []).forEach(function(b) {
var btn = node("button", "ssb-dlg-btn ssb-dlg-" + (b.kind || "blue"), b.label);
btn.type = "button";
btn.addEventListener("click", function() {
sound("ui_click");
press(b, btn);
});
if (b.primary) primary = btn;
foot.appendChild(btn);
});
panel.appendChild(foot);
ov.appendChild(panel);
var done = false;
function finish(v) {
if (done) return;
done = true;
window.removeEventListener("keydown", onKey, true);
window.removeEventListener("keyup", swallow, true);
window.removeEventListener("keypress", swallow, true);
ov.remove();
if (current === finish) current = null;
try {
if (prevFocus && prevFocus.isConnected && prevFocus.focus) prevFocus.focus({
preventScroll: true
});
} catch (e) {
sschErr("ui#2", e)
}
resolve(v);
}
finish.cancelValue = o.cancel;
current = finish;
function press(b, btn) {
if (b.run) {
b.run(input, btn, panel);
return;
}
if (b.input) {
var v = input.value,
msg = o.input.validate ? o.input.validate(v) : "";
if (msg) {
err.textContent = msg;
input.setAttribute("aria-invalid", "true");
input.focus();
return;
}
finish(v);
return;
}
finish(b.value);
}
function swallow(e) {
e.stopPropagation();
}
function onKey(e) {
e.stopPropagation();
if (e.key === "Escape") {
e.preventDefault();
sschEatKeyUp("Escape");
finish(o.cancel);
} else if (e.key === "Enter" && !e.isComposing) {
e.preventDefault();
sschEatKeyUp("Enter");
var f = document.activeElement;
if (f && f.tagName === "BUTTON" && panel.contains(f)) f.click();
else if (primary) primary.click();
} else if (e.key === "Tab") {
e.preventDefault();
var list = [].slice.call(panel.querySelectorAll(
"input:not(:disabled), button:not(:disabled)")),
i = list.indexOf(document.activeElement);
var next = list[i < 0 ? (e.shiftKey ? list.length - 1 : 0) : (i + (e.shiftKey ? -1 :
1) + list.length) % list.length];
if (next) next.focus();
}
}
window.addEventListener("keydown", onKey, true);
window.addEventListener("keyup", swallow, true);
window.addEventListener("keypress", swallow, true);
var downOnBackdrop = false;
ov.addEventListener("mousedown", function(e) {
downOnBackdrop = e.target === ov;
});
ov.addEventListener("click", function(e) {
if (e.target === ov && downOnBackdrop) finish(o.cancel);
});
document.body.appendChild(ov);
sound("ui_popupopen");
if (input) {
input.focus();
input.select();
} else if (primary) primary.focus();
});
}
function copy(text, field) {
var ok = function() {
toast("Copied to clipboard.", {
type: "success"
});
};
var legacy = function() {
try {
if (field) {
field.focus();
field.select();
}
if (field && document.execCommand("copy")) {
ok();
return;
}
} catch (e) {
sschErr("ui#3", e)
}
toast("Your browser blocked copying. Select the code and press Ctrl+C.", {
type: "error"
});
};
if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok,
legacy);
else legacy();
}
var api = {
toast: toast,
confirm: function(o) {
o = o || {};
return dialog({
title: o.title,
text: o.text,
cancel: false,
buttons: [{
label: o.cancelLabel || "Cancel",
kind: "blue",
value: false
}, {
label: o.ok || "OK",
kind: o.danger ? "red" : "green",
value: true,
primary: true
}]
});
},
prompt: function(o) {
o = o || {};
return dialog({
title: o.title,
text: o.text,
cancel: null,
input: {
value: o.value,
placeholder: o.placeholder,
validate: o.validate,
maxLength: o.maxLength
},
buttons: [{
label: "Cancel",
kind: "blue",
value: null
}, {
label: o.ok || "OK",
kind: "green",
input: true,
primary: true
}]
});
},
showCode: function(o) {
o = o || {};
return dialog({
title: o.title || "Your Code",
text: o.text,
cancel: undefined,
input: {
value: o.code,
readOnly: true
},
buttons: [{
label: "Copy",
kind: "yolk",
run: function(field) {
copy(field.value, field);
}
}, {
label: "Close",
kind: "blue",
value: undefined,
primary: true
}]
});
},
copyCode: function(code, what) {
var done = function() {
toast(what + " copied to clipboard.", {
type: "success",
code: code
});
};
var fallback = function() {
api.showCode({
title: what,
text: "Your browser blocked the clipboard. Copy the code below.",
code: code
});
};
if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(code).then(done, fallback);
fallback();
return Promise.resolve();
},
ensureCss: ensureCss
};
return api;
})();

  // ---- Viewport Box, Dot Border v2 Migration & DOM Style Helpers ----
  function sschViewBox() { return { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight }; };
  if (!localStorage.getItem("ch2-dotBorderV2")) {
localStorage.removeItem("ch2-dotBorder");
localStorage.setItem("ch2-dotBorderV2", "1");
}
  let t = new Map;
function o(e) {
let o = t.get(e);
if (o && o.isConnected) return o;
let n = document.getElementById(e);
if (n) t.set(e, n);
else t.delete(e);
return n;
}
function a(e, n, i) {
let a = o(e);
if (!a) {
(a = document.createElement("style")).id = e;
(i || document.head || document.documentElement).appendChild(a);
t.set(e, a);
}
if (undefined !== n && a.textContent !== n) a.textContent = n;
return a;
}

  // ---- Crosshair State, History, Profiles & In-Game Reticle Renderer ----
  let A = {
enabled: JSON.parse(localStorage.getItem("ch2-enabled") ?? "true"),
hideCrosshair: JSON.parse(localStorage.getItem("ch2-hideCrosshair") ?? "false"),
armColor: (localStorage.getItem("ch2-armColor") ?? "#ffffff").replace(/^"|"$/g, ""),
armBorder: (localStorage.getItem("ch2-armBorder") ?? "#000000").replace(/^"|"$/g, ""),
armLength: parseFloat(localStorage.getItem("ch2-armLength") ?? "0.75"),
armWidth: parseFloat(localStorage.getItem("ch2-armWidth") ?? "0.3"),
armOpacity: parseFloat(localStorage.getItem("ch2-armOpacity") ?? "1"),
armRotation: parseInt(localStorage.getItem("ch2-armRotation") ?? "0"),
armGap: parseInt(localStorage.getItem("ch2-armGap") ?? "0"),
armScale: parseFloat(localStorage.getItem("ch2-armScale") ?? "1"),
hideDot: JSON.parse(localStorage.getItem("ch2-hideDot") ?? "false"),
hideDotShotgun: JSON.parse(localStorage.getItem("ch2-hideDotShotgun") ?? "false"),
dotShape: (localStorage.getItem("ch2-dotShape") ?? "dot").replace(/^"|"$/g, ""),
dotColor: (localStorage.getItem("ch2-dotColor") ?? "#ffffff").replace(/^"|"$/g, ""),
dotBorder: (localStorage.getItem("ch2-dotBorder") ?? localStorage.getItem("ch2-armBorder") ?? "#000000").replace(/^"|"$/g, ""),
dotBorderWidth: parseFloat(localStorage.getItem("ch2-dotBorderWidth") ?? "0.05"),
dotRound: JSON.parse(localStorage.getItem("ch2-dotRound") ?? "false"),
dotOpacity: parseFloat(localStorage.getItem("ch2-dotOpacity") ?? "1"),
dotPlusLen: parseInt(localStorage.getItem("ch2-dotPlusLen") ?? "8"),
dotPlusWidth: parseInt(localStorage.getItem("ch2-dotPlusWidth") ?? "2"),
dotScale: parseFloat(localStorage.getItem("ch2-dotScale") ?? "1"),
plusScale: parseFloat(localStorage.getItem("ch2-plusScale") ?? "1"),
staticColor: (localStorage.getItem("ch2-staticColor") ?? "#ffffff").replace(/^"|"$/g, ""),
staticBorder: (localStorage.getItem("ch2-staticBorder") ?? "#000000").replace(/^"|"$/g, ""),
staticOpacity: parseFloat(localStorage.getItem("ch2-staticOpacity") ?? "1"),
staticLength: parseFloat(localStorage.getItem("ch2-staticLength") ?? "0.75"),
staticWidth: parseFloat(localStorage.getItem("ch2-staticWidth") ?? "0.3"),
staticGap: parseFloat(localStorage.getItem("ch2-staticGap") ?? "3"),
staticOutlineEnabled: JSON.parse(localStorage.getItem("ch2-staticOutlineEnabled") ?? "true"),
armOutlineEnabled: JSON.parse(localStorage.getItem("ch2-armOutlineEnabled") ?? "true"),
dotOutlineEnabled: JSON.parse(localStorage.getItem("ch2-dotOutlineEnabled") ?? "true"),
stillScale: parseFloat(localStorage.getItem("ch2-stillScale") ?? "1")
},
B = {
enabled: false,
hideCrosshair: false,
armColor: "#ffffff",
armBorder: "#000000",
dotBorder: "#000000",
dotBorderWidth: .05,
armLength: .75,
armWidth: .3,
armOpacity: 1,
armRotation: 0,
armGap: 0,
armScale: 1,
hideDot: false,
hideDotShotgun: false,
dotShape: "dot",
dotColor: "#ffffff",
dotRound: false,
dotOpacity: 1,
dotPlusLen: 8,
dotPlusWidth: 2,
dotScale: 1,
plusScale: 1,
staticColor: "#ffffff",
staticBorder: "#000000",
staticOpacity: 1,
staticLength: .75,
staticWidth: .3,
staticGap: 3,
staticOutlineEnabled: true,
armOutlineEnabled: true,
dotOutlineEnabled: true,
stillScale: 1
};
function F(e, t) {
localStorage.setItem("ch2-" + e, typeof t == "string" ? t : JSON.stringify(t));
_chDirty = true;
_chTrack();
}
let _chDirty = false,
_updP = null,
_updT = 0,
_chHalf = 0,
_chIO = null,
_updPend = {};
let _chUndo = [],
_chRedo = [],
_chT = 0,
_chApplying = 0,
_chLastJ = JSON.stringify(A);
function _chTrack() {
if (!_chApplying) {
clearTimeout(_chT);
_chT = setTimeout(_chCommit, 350);
}
}
function _chCommit() {
clearTimeout(_chT);
_chT = 0;
let j = JSON.stringify(A);
if (j !== _chLastJ) {
_chUndo.push(_chLastJ);
if (_chUndo.length > 40) _chUndo.shift();
_chRedo = [];
_chLastJ = j;
if (sschChPaint) sschChPaint();
}
}
function _chFlush() {
if (_updT) {
clearTimeout(_updT);
_updT = 0;
let o = _updPend;
_updPend = {};
Object.keys(o).forEach(k => F(k, o[k]));
}
if (_chT) _chCommit();
}
function _chApply(j) {
let snap;
try {
snap = JSON.parse(j)
} catch (e) {
return
}
_chApplying = 1;
try {
let prev = Object.assign({}, A);
Object.assign(A, snap);
Object.keys(A).forEach(k => {
if (prev[k] !== A[k]) F(k, A[k]);
});
} finally {
_chApplying = 0
}
_chLastJ = JSON.stringify(A);
if (sschChRebuild) sschChRebuild();
else {
G();
Y();
}
if (sschChPaint) sschChPaint();
}
function _chSaved() {
let n = z(),
p = n && N()[n];
return p ? Object.assign({}, A, _withDot(p), {
enabled: true
}) : null
}
const sschChHist = {
undo() {
_chFlush();
if (!_chUndo.length) return false;
_chRedo.push(JSON.stringify(A));
_chApply(_chUndo.pop());
return true
},
redo() {
_chFlush();
if (!_chRedo.length) return false;
_chUndo.push(JSON.stringify(A));
_chApply(_chRedo.pop());
return true
},
revert() {
_chFlush();
let p = _chSaved();
if (!p || !sschChHist.dirty()) return false;
_chUndo.push(JSON.stringify(A));
if (_chUndo.length > 40) _chUndo.shift();
_chRedo = [];
_chApply(JSON.stringify(p));
return true
},
canUndo: () => _chUndo.length > 0 || !!_chT,
canRedo: () => _chRedo.length > 0,
dirty() {
let p = _chSaved();
return !!p && Object.keys(B).some(k => k !== "enabled" && JSON.stringify(p[k]) !== JSON.stringify(A[k]))
}
};
document.addEventListener("keydown", ev => {
if (!active || !(ev.ctrlKey || ev.metaKey) || ev.altKey || document.pointerLockElement) return;
let k = (ev.key || "").toLowerCase();
if (k !== "z" && k !== "y") return;
let sec = document.getElementById("mod-crosshair-section");
if (!sec || !sec.offsetParent || document.getElementById("ssch-dialog-overlay")) return;
let ae = document.activeElement;
if (ae && (/^(TEXTAREA|SELECT)$/.test(ae.tagName) || ae.isContentEditable || ae.tagName === "INPUT" &&
/^(text|number|search)$/i.test(ae.type))) return;
ev.preventDefault();
ev.stopPropagation();
let done = k === "y" || ev.shiftKey ? sschChHist.redo() : sschChHist.undo();
if (done) try {
ef("ui_click");
} catch (e) {
sschErr("crosshair.undo", e)
}
}, true);
function schedUpd(e, t) {
_updPend[e] = t;
if (!_updP) _updP = requestAnimationFrame(() => {
_updP = null;
G();
Y();
});
clearTimeout(_updT);
_updT = setTimeout(() => {
let o = _updPend;
_updPend = {};
Object.keys(o).forEach(e => F(e, o[e]));
}, 150);
}
function _sd(e, t) {
if (e && e.style.display !== t) e.style.display = t;
}
let T = "ch2-profiles",
H = "ch2-currentProfile";
function N() {
try {
return JSON.parse(localStorage.getItem(T)) || {}
} catch (e) {
return {}
}
}
function M(e) {
localStorage.setItem(T, JSON.stringify(e))
}
function z() {
return localStorage.getItem(H) || ""
}
function O(e) {
localStorage.setItem(H, e || "")
}
function PO(e) {
e = e || N();
let o;
try {
o = JSON.parse(localStorage.getItem("ch2-profileOrder"))
} catch (x) {
o = null
}
if (!Array.isArray(o)) o = [];
let k = Object.keys(e),
r = o.filter((n, i) => k.includes(n) && o.indexOf(n) === i);
k.forEach(n => r.includes(n) || r.push(n));
return r;
}
function PS(r) {
localStorage.setItem("ch2-profileOrder", JSON.stringify(r))
}
function _dbw(o) {
let w = parseFloat(o.dotBorderWidth);
return isFinite(w) ? Math.max(0, w) : .05
}
function _dsz(o) {
return +(Math.max(0, o.armWidth - .1) + 2 * _dbw(o)).toFixed(4)
}
function _dbc(o) {
return o.dotBorder || o.armBorder || "#000000"
}
function _withDot(o) {
return Object.assign({}, B, {
dotBorder: o && o.armBorder || B.dotBorder
}, o)
}
function D(e) {
if (!e) return false;
let t = N();
t[e] = Object.assign({}, A, {
enabled: true
});
M(t);
O(e);
setTimeout(() => sschChPaint && sschChPaint());
return true;
}
function R() {
if (!active) return;
let e = a("ssch-arm-style", undefined);
if (!A.enabled) {
if (e.textContent) e.textContent = "";
return
}
let t = document.getElementById("crosshairContainer");
if (t) t.style.transform = `rotate(${A.armRotation % 90 ? A.armRotation : 0}deg)`;
let o = A.armLength * A.armScale,
n = A.armWidth * A.armScale,
i = Math.min(.05 * A.armScale, .3 * n);
let fs = 40;
if (t) {
let _f = parseFloat(getComputedStyle(t).fontSize);
if (_f > 0) fs = _f;
}
let dpr = window.devicePixelRatio || 1,
us = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ssch-ch-scale")) ||
parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ssch-ui-scale")) || 1,
px = v => +(v / dpr).toFixed(5) + "px",
sz = v => px(v + .004),
Hd = Math.max(1, Math.round(o * fs * dpr)),
Wd = Math.max(1, Math.round(n * fs * dpr)),
Bd = i * fs > .25 ? Math.max(1, Math.round(i * fs * dpr)) :
0;
if (Bd && 2 * Bd > Math.min(Wd, Hd) && (A.armOutlineEnabled === false || String(A.armBorder).toLowerCase() ===
String(A.armColor).toLowerCase())) Bd = 0;
_chHalf = Wd % 2 / 2;
let g = A.armGap * us * dpr,
gap = `${A.armGap}px * var(--ssch-ch-scale, var(--ssch-ui-scale, 1)) + ${px(Math.round(g - _chHalf) + _chHalf - g)}`;
e.innerHTML = `.crosshair {
				position: absolute !important;
				transform-origin: 50% calc(-1 * (${gap})) !important;
				top: calc(50% + ${gap} + var(--ssch-ch-dy, 0px)) !important;
				box-sizing: border-box !important;
				border: solid ${Bd ? sz(Bd) : "0px"} ${A.armOutlineEnabled === false ? "transparent" : A.armBorder} !important;
				height: ${sz(Hd)} !important;
				opacity: ${A.armOpacity} !important;
			}.crosshair.normal {
				left: calc(50% - ${px(Wd / 2)} + var(--ssch-ch-dx, 0px)) !important;
				background: ${A.armColor} !important;
				background-clip: ${A.armOutlineEnabled === false ? "padding-box" : "border-box"} !important;
				width: ${sz(Wd)} !important;
			}.crosshair.powerful {
				left: calc(50% - ${px(Wd / 2)} + var(--ssch-ch-dx, 0px)) !important;
				background: red !important;
				background-clip: ${A.armOutlineEnabled === false ? "padding-box" : "border-box"} !important;
				width: ${sz(Wd)} !important;
			}.shotReticle.fill.normal {
				border-color: ${A.armColor} !important;
				border-left: solid transparent !important;
				border-right: solid transparent !important;
				border-width: 0.18em !important;
				padding: 0.18em !important;
			}
		`;
_chAlign(t)
}
function _chAlign(t) {
if (!t) return;
if (window.IntersectionObserver && (!_chIO || _chIO.t !== t)) {
if (_chIO) _chIO.disconnect();
_chIO = new IntersectionObserver(es => es.forEach(en => en.isIntersecting && _chAt(en.target, en.boundingClientRect)));
_chIO.t = t;
_chIO.observe(t);
}
if (t.getClientRects().length) _chAt(t, t.getBoundingClientRect());
}
function _chAt(t, r) {
let dpr = window.devicePixelRatio || 1,
on = A.enabled && !(A.armRotation % 90),
d = v => {
v = Math.round(v * dpr * 64) / 64;
return on ? +((Math.round(v - _chHalf) + _chHalf - v) / dpr).toFixed(5) + "px" : "0px"
};
t.style.setProperty("--ssch-ch-dx", d(r.left + r.width / 2));
t.style.setProperty("--ssch-ch-dy", d(r.top + r.height / 2));
}
function q() {
if (!active) return;
let e = a("ssch-dot-style", undefined),
t = o("reticleDot");
if (!A.enabled) {
a("ssch-dot-style", "");
if (t) {
t.innerHTML = "";
t.removeAttribute("style");
}
return
}
if (!document.pointerLockElement) {
a("ssch-dot-style", "");
if (t) {
t.innerHTML = "";
t.removeAttribute("style");
}
return
}
if (A.hideDot || A.dotShape === "still") {
a("ssch-dot-style",
"#reticleDot { display: none !important; visibility: hidden !important; } #reticleDot .ch2-bar { display: none !important; }"
);
if (t) t.innerHTML = "";
return
}
if (A.dotShape === "plus") {
a("ssch-dot-style", `
				#reticleDot {
					display: block !important; visibility: visible !important;
					position: absolute !important; top: 50% !important; left: 50% !important;
					transform: translate(-50%, -50%) scale(${A.plusScale}) !important;
					width: 0 !important; height: 0 !important;
					background: none !important; border: none !important;
					opacity: ${A.dotOpacity} !important;
				}
				#reticleDot .ch2-bar {
					position: absolute !important; background-color: ${A.dotColor} !important;
				}
				#reticleDot .ch2-bar.h {
					top: 50% !important; left: 50% !important;
					width: calc(${A.dotPlusWidth}px * var(--ssch-ch-scale, var(--ssch-ui-scale, 1))) !important; height: calc(${A.dotPlusLen}px * var(--ssch-ch-scale, var(--ssch-ui-scale, 1))) !important;
					transform: translate(-50%, -50%) rotate(90deg) !important;
				}
				#reticleDot .ch2-bar.v {
					left: 50% !important; top: 50% !important;
					width: calc(${A.dotPlusWidth}px * var(--ssch-ch-scale, var(--ssch-ui-scale, 1))) !important; height: calc(${A.dotPlusLen}px * var(--ssch-ch-scale, var(--ssch-ui-scale, 1))) !important;
					transform: translate(-50%, -50%) !important;
				}
			`);
if (t && !t.querySelector(".ch2-bar")) t.innerHTML =
'<div class="ch2-bar h"></div><div class="ch2-bar v"></div>';
} else {
a("ssch-dot-style", `
				#reticleDot {
					display: block !important; visibility: visible !important;
					position: absolute !important;
					top: 50% !important; left: 50% !important;
					transform: translate(-50%, -50%) scale(${A.dotScale}) !important;
					background-color: ${A.dotColor} !important;
					box-sizing: border-box !important;
					border: solid ${_dbw(A)}em ${A.dotOutlineEnabled === false ? "transparent" : _dbc(A)} !important;
					background-clip: ${A.dotOutlineEnabled === false ? "padding-box" : "border-box"} !important;
					width: ${_dsz(A)}em !important; height: ${_dsz(A)}em !important;
					opacity: ${A.dotOpacity} !important;
					border-radius: ${A.dotRound ? "100%" : "0"} !important;
				}
			`);
if (t) t.innerHTML = "";
}
}
function j() {
if (!active) return;
let e = a("ssch-static-style", undefined),
t = document.getElementById("ssch-static-cont");
if (!A.enabled || A.dotShape !== "still" || A.hideDot) {
a("ssch-static-style", "");
if (t) t.remove();
return
}
if (!t) {
(t = document.createElement("div")).id = "ssch-static-cont";
t.innerHTML =
'<div class="ch2-sa"></div><div class="ch2-sa"></div><div class="ch2-sa"></div><div class="ch2-sa"></div>';
document.body.appendChild(t);
}
t.style.display = document.pointerLockElement ? "" : "none";
let o = document.getElementById("crosshairContainer"),
fs = o && parseFloat(getComputedStyle(o).fontSize) || 40,
dpr = window.devicePixelRatio || 1,
k = A.stillScale || 1,
us = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ssch-ch-scale")) ||
parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ssch-ui-scale")) || 1,
Wd = Math.max(1, Math.round(A.staticWidth * fs * k * dpr)),
Hd = Math.max(0, Math.round(A.staticLength * fs * k * dpr)),
Gd = Math.max(0, Math.round(A.staticGap * us * k * dpr)),
Bf = A.staticOutlineEnabled ? .05 * fs * k * dpr : 0,
Bd = Bf > .5 ? Math.max(1, Math.round(Bf)) : 0;
if (Bd * 2 >= Wd) Bd = Math.max(0, Math.floor((Wd - 1) / 2));
let vb = sschViewBox(),
x0 = Math.round(vb.width * dpr / 2 - Wd / 2),
y0 = Math.round(vb.height * dpr / 2 - Wd / 2),
cx = x0 + Wd / 2,
cy = y0 + Wd / 2,
px = v => +(v / dpr).toFixed(4) + "px",
box = (l, tp, w, h) =>
`left:${px(l)} !important; top:${px(tp)} !important; width:${px(w)} !important; height:${px(h)} !important;`,
arms = [box(x0, Math.floor(cy + Gd), Wd, Hd), box(Math.ceil(cx - Gd) - Hd, y0, Hd, Wd), box(x0, Math.ceil(
cy - Gd) - Hd, Wd, Hd), box(Math.floor(cx + Gd), y0, Hd, Wd)];
t.querySelectorAll(".ch2-sa").forEach(e => e.style.removeProperty("transform"));
a("ssch-static-style", `
			#ssch-static-cont {
				position: fixed !important; top: 0 !important; left: 0 !important;
				width: 0 !important; height: 0 !important; pointer-events: none !important;
				z-index: 99999 !important; transform: none !important;
			}
			#ssch-static-cont .ch2-sa {
				position: absolute !important; margin: 0 !important; transform: none !important;
				background: ${A.staticColor} !important;
				border: ${Bd ? `solid ${px(Bd)} ${A.staticBorder}` : "none"} !important;
				opacity: ${A.staticOpacity} !important; box-sizing: border-box !important;
			}
			${arms.map((st, idx) => `#ssch-static-cont .ch2-sa:nth-child(${idx + 1}) { ${st} }`).join("\n\t\t\t")}
		`);
}
function W() {
if (!active) return;
a("ssch-hide-style", A.hideCrosshair ? "#crosshairContainer{display:none!important}" : "")
}
function G() {
R();
q();
j();
W();
}! function _dprWatch() {
try {
let m = matchMedia("(resolution: " + (window.devicePixelRatio || 1) + "dppx)");
m.addEventListener("change", () => {
if (active && A.enabled) {
R();
j();
}
_dprWatch();
}, {
once: true
})
} catch (e) {
sschErr("crosshair.dpr", e)
}
}();
window.addEventListener("resize", () => {
clearTimeout(sschRszT);
sschRszT = setTimeout(() => {
if (active && A.enabled) G();
}, 150);
});
let K = null,
U = null,
_lastReticleDot = null;
function Y() {
if (!sschYP) {
sschYP = 1;
requestAnimationFrame(() => {
sschYP = 0;
_Yimpl();
});
}
}
function _Yimpl() {
let e = document.getElementById("ch2-preview-wrap");
if (!e) return;
let t = localStorage.getItem("ch2-previewBg") || "#ffffff",
o = A.enabled ? A : B,
n = o.armLength * o.armScale,
i = o.armWidth * o.armScale,
a = Math.min(.05 * o.armScale, .3 * i).toFixed(4),
r =
`position:absolute;transform-origin:50% ${-(o.armGap || 0)}px;top:${o.armGap || 0}px;left:calc(-${(i / 2).toFixed(4)}em);width:${i}em;height:${n}em;background:${o.armColor};background-clip:${o.armOutlineEnabled === false ? "padding-box" : "border-box"};border:solid ${a}em ${o.armOutlineEnabled === false ? "transparent" : o.armBorder};opacity:${o.armOpacity};box-sizing:border-box;`,
s = "";
if (!o.hideDot) {
if (o.dotShape === "still") {
let l = o.staticOutlineEnabled ? `solid 0.05em ${o.staticBorder}` : "none",
d =
`position:absolute;transform-origin:50% -${o.staticGap}px;top:${o.staticGap}px;left:calc(-${o.staticWidth / 2}em);width:${o.staticWidth}em;height:${o.staticLength}em;background:${o.staticColor};border:${l};opacity:${o.staticOpacity};box-sizing:border-box;`;
s = `<div style="position:absolute;top:0;left:0;width:0;height:0;transform:scale(${o.stillScale});"><div style="${d}transform:rotate(0deg);"></div><div style="${d}transform:rotate(90deg);"></div><div style="${d}transform:rotate(180deg);"></div><div style="${d}transform:rotate(270deg);"></div></div>`
} else s = o.dotShape === "plus" ?
`<div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) scale(${o.plusScale});font-size: 24px;opacity:${o.dotOpacity};width:0;height:0;background:none;border:none;"><div style="position:absolute;background:${o.dotColor};top:50%;left:50%;width:${o.dotPlusWidth}px;height:${o.dotPlusLen}px;transform:translate(-50%,-50%) rotate(90deg);"></div><div style="position:absolute;background:${o.dotColor};top:50%;left:50%;width:${o.dotPlusWidth}px;height:${o.dotPlusLen}px;transform:translate(-50%,-50%);"></div></div>` :
`<div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) scale(${o.dotScale});font-size: 24px;opacity:${o.dotOpacity};box-sizing:border-box;width:${_dsz(o)}em;height:${_dsz(o)}em;background:${o.dotColor};border:solid ${_dbw(o)}em ${o.dotOutlineEnabled === false ? "transparent" : _dbc(o)};background-clip:${o.dotOutlineEnabled === false ? "padding-box" : "border-box"};border-radius:${o.dotRound ? "100%" : "0"};"></div>`
}
let c = o.hideCrosshair ? "" : `
				<div style="${r}transform:rotate(0deg);"></div>
				<div style="${r}transform:rotate(90deg);"></div>
				<div style="${r}transform:rotate(180deg);"></div>
				<div style="${r}transform:rotate(270deg);"></div>
		`;
e.style.background = t;
document.querySelectorAll("#mod-crosshair-section .ch2-bg-swatch").forEach(b => b.classList.toggle("on", b.dataset.hex === String(t).toLowerCase()));
e.style.position = "relative";
e.innerHTML = `<div style="position:absolute;top:0;left:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;overflow:hidden;">
			<div style="position:relative;width:0;height:0;font-size: 24px;zoom:calc(1 / var(--ssb-gui, 1));transform:rotate(${o.armRotation}deg);">
				${c}
				${s}
			</div>
		</div>`;
}
function V() {
if (!active) return;
R();
W();
j();
(function e() {
let t = document.getElementById("reticleDot");
if (t && (t !== _lastReticleDot)) {
_lastReticleDot = t;
if (A.enabled) q();
}
}());
if (!sschVLockHook) {
sschVLockHook = 1;
document.addEventListener("pointerlockchange",
() => {
if (!active) return;
if (document.pointerLockElement) j();
if (A.enabled) q();
let e = document.getElementById("ssch-static-cont");
if (e) e.style.display = document.pointerLockElement ? "" : "none";
});
}
}
sschMenuPoll(function _ssbSpectateCheck() {
if (!active || document.hidden) return;
if (!document.pointerLockElement) {
if (U !== false && K) {
K.textContent = "";
U = false;
}
sschSpecCount = 0;
return
}
if (!K) K = a("ssch-spec-hide");
let confirmed, vs = function() {
try {
let a = window.vueApp?.$data || window.vueData || window.vueApp,
r = a?.ui?.game;
if (r && typeof r.spectate == "boolean") return r.spectate
} catch (s) {
sschErr("spectate.vue", s)
}
return null
}();
if (vs !== null) {
sschSpecCount = 0;
confirmed = vs;
} else {
let t = false;
try {
for (let o of document.querySelectorAll("div.h4.margins_sm")) {
if (!/spectat/i.test(o.textContent || "") || o.checkVisibility && !o.checkVisibility())
continue;
let n = o.getBoundingClientRect();
if (n.width > 0 && n.height > 0) {
t = true;
break
}
}
} catch (i) {
sschErr("spectate.dom", i)
}
sschSpecCount = t ? (sschSpecCount || 0) + 1 : 0;
confirmed = sschSpecCount >= 2;
}
if (confirmed !== U) {
U = confirmed;
K.textContent = confirmed ?
"#reticleDot, #reticleDot .ch2-bar, #ssch-static-cont { display: none !important; visibility: hidden !important; }" :
"";
}
}, 2e3, {
inMatch: true
});
(function _ssbShotgunDot() {
let on = false,
lbl = null,
obs = null;
const apply = function() {
if (!active) return;
try {
let w = lbl && lbl.isConnected ? lbl : document.getElementById("weaponName"),
want = !!(A.enabled && A.hideDotShotgun && w && /^\s*Dozen Gauge\s*$/i.test(w.textContent || ""));
if (want !== on) {
on = want;
a("ssch-sg-hide", want ?
"#reticleDot, #reticleDot .ch2-bar, #ssch-static-cont { display: none !important; visibility: hidden !important; }" :
"");
}
} catch (e) {
sschErr("shotgundot#1", e)
}
};
sschShotgunDot = apply;
sschMenuPoll(function() {
try {
let w = document.getElementById("weaponName");
if (w && w !== lbl) {
if (obs) obs.disconnect();
lbl = w;
obs = new MutationObserver(apply);
sschSgObs = obs;
obs.observe(w, {
childList: true,
characterData: true,
subtree: true
});
}
apply();
} catch (e) {
sschErr("shotgundot#2", e)
}
}, 2e3, {
inMatch: true
});
})
();
  sschMenuPoll(function() {
    let rd = document.getElementById("reticleDot");
    if (rd && rd !== _lastReticleDot) { _lastReticleDot = rd; if (A.enabled) q(); }
    if (!document.pointerLockElement && A.enabled && _chDirty) { _chDirty = false; q(); }
  }, 1000, { inMatch: true });

  // ---- Share Code Bit-Packers & Unpackers (X-, SSB-, Base64, Valorant) ----
  function _ssbPackNum(val, scale = 100, offset = 0) {
return Math.round((val + offset) * scale).toString(36);
}
function _ssbUnpackNum(valStr, scale = 100, offset = 0) {
let parsed = parseInt(valStr, 36);
return isNaN(parsed) ? 0 : (parsed / scale) - offset;
}
function _ssbPackColor(hex) {
if (!hex) return "0";
return parseInt(hex.replace("#", ""), 16).toString(36);
}
function _ssbUnpackColor(valStr) {
// Zero is black in the packer's base-36 RGB value; only a missing value means white.
if (!valStr) return "#ffffff";
let parsed = parseInt(valStr, 36);
return "#" + (isNaN(parsed) ? "ffffff" : parsed.toString(16).padStart(6, "0"));
}
function packCrosshair(p) {
let parts = [];
if (p.hideCrosshair) parts.push("Hc1");
if (p.armColor && p.armColor.toLowerCase() !== "#ffffff") parts.push("Ac" +
_ssbPackColor(p.armColor));
if (p.armBorder && p.armBorder.toLowerCase() !== "#000000") parts.push("Ab" +
_ssbPackColor(p.armBorder));
if (p.armLength !== 0.75) parts.push("Al" + _ssbPackNum(p.armLength));
if (p.armWidth !== 0.3) parts.push("Aw" + _ssbPackNum(p.armWidth));
if (p.armOpacity !== 1) parts.push("Ao" + _ssbPackNum(p.armOpacity));
if (p.armRotation !== 0) parts.push("Ar" + _ssbPackNum(p.armRotation, 1));
if (p.armGap !== 0) parts.push("Ag" + _ssbPackNum(p.armGap, 1, 100));
if (p.armScale !== 1) parts.push("As" + _ssbPackNum(p.armScale));
if (p.armOutlineEnabled === false) parts.push("Ae0");
if (p.hideDot) parts.push("Hd1");
if (p.dotShape && p.dotShape !== "dot") parts.push("Ds" + (p.dotShape === "plus" ?
"p" : "s"));
if (p.dotColor && p.dotColor.toLowerCase() !== "#ffffff") parts.push("Dc" +
_ssbPackColor(p.dotColor));
if (p.dotRound) parts.push("Dr1");
if (_dbc(p).toLowerCase() !== (p.armBorder || "#000000").toLowerCase()) parts.push(
"Db" + _ssbPackColor(_dbc(p)));
if (_dbw(p) !== .05) parts.push("Dw" + _ssbPackNum(_dbw(p)));
if (p.dotOutlineEnabled === false) parts.push("De0");
if (p.dotOpacity !== 1) parts.push("Do" + _ssbPackNum(p.dotOpacity));
if (p.dotPlusLen !== 8) parts.push("Pl" + _ssbPackNum(p.dotPlusLen, 1));
if (p.dotPlusWidth !== 2) parts.push("Pw" + _ssbPackNum(p.dotPlusWidth, 1));
if (p.dotScale !== 1) parts.push("Dz" + _ssbPackNum(p.dotScale));
if (p.plusScale !== 1) parts.push("Ps" + _ssbPackNum(p.plusScale));
if (p.staticColor && p.staticColor.toLowerCase() !== "#ffffff") parts.push("Sc" +
_ssbPackColor(p.staticColor));
if (p.staticBorder && p.staticBorder.toLowerCase() !== "#000000") parts.push("Sb" +
_ssbPackColor(p.staticBorder));
if (p.staticOpacity !== 1) parts.push("So" + _ssbPackNum(p.staticOpacity));
if (p.staticLength !== 0.75) parts.push("Sl" + _ssbPackNum(p.staticLength));
if (p.staticWidth !== 0.3) parts.push("Sw" + _ssbPackNum(p.staticWidth));
if (p.staticGap !== 3) parts.push("Sg" + _ssbPackNum(p.staticGap));
if (!p.staticOutlineEnabled) parts.push("Se0");
if (p.stillScale !== 1) parts.push("Ss" + _ssbPackNum(p.stillScale));
return "X-" + parts.join("");
}
function _ssbIsValorantCode(v) {
return /^\s*0\s*;/.test(String(v));
}
function _ssbValorantCrosshair(code, defaults, height) {
const bad = () => new Error("Invalid code format");
const tok = String(code).trim().replace(/;+$/, "").split(";").map(x => x.trim());
if (tok[0] !== "0") throw bad();
const secs = {
"0": {}
};
let cur = "0";
for (let i = 1; i < tok.length;) {
if (/^[A-Z]$/.test(tok[i])) {
cur = tok[i];
secs[cur] = secs[cur] || {};
i++;
continue
}
if (i + 1 >= tok.length) throw bad();
secs[cur][tok[i]] = tok[i + 1];
i += 2;
}
const P = secs.P;
if (!P) throw bad();
const num = (k, def) => {
if (!(k in P)) return def;
const v = parseFloat(P[k]);
if (!isFinite(v)) throw bad();
return v
};
const R2 = v => Math.round(v * 100) / 100,
CL = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const em = px => px / 21.06,
k = (height > 0 ? height : 1080) / 1080;
const fsH = .0195 * (height > 0 ? height : 1080),
Bt = Math.max(1, Math.round(.05 *
fsH)); // the game's em and its arms' outline, in px

const PRESET = ["#ffffff", "#00ff00", "#7fff00", "#dfff00", "#ffff00", "#00ffff",
"#ff00ff", "#ff0000"
];
const ci = Math.round(num("c", 0));
let col = PRESET[ci] || "#ffffff";
if (ci === 8 && /^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(P.u || "")) col = "#" + P.u
.slice(0, 6).toLowerCase();
const outline = num("h", 1) !== 0 && num("t", 1) > 0 && num("o", .5) >= .2;
const ob = outline ? 1.053 : 0;
/* Outlines off: the arms keep their border box but draw it transparent (Outline off, padding-box), so the stored
size is the fill plus two borders. The border is whole screen pixels as R() rounds it (at this window's height),
so the fill comes out exactly Valorant's pixels, as it did before the switch was turned off here. */
const bdPx = (w, s) => {
const i = Math.min(.05 * s, .3 * w) * fsH;
return i > .25 ? Math.max(1, Math.round(i)) : 0
};
// The border R() will draw around a fill of fillPx at Scale s (it depends on the width it borders).
const bdFor = (fillPx, s) => bdPx((fillPx + 2 * bdPx((fillPx + 2 * Bt) / fsH, s)) / fsH, s);
const iT = num("0t", 2),
iA = num("0a", .8),
iO = num("0o", 3);
let iL = num("0l", 6);
if (iL <= 0 && "0v" in P) iL = Math.max(0, num("0v", 0));
const inner = num("0b", 1) !== 0 && iT > 0 && iL > 0 && iA > .02;
const oT = num("1t", 2),
oA = num("1a", .35),
oO = num("1o", 10);
let oL = num("1l", 2);
if (oL <= 0 && "1v" in P) oL = Math.max(0, num("1v", 0));
const outer = num("1b", 1) !== 0 && oT > 0 && oL > 0 && oA > .02;
const dZ = num("z", 2),
dA = num("a", 1);
const dot = num("d", 0) !== 0 && dZ > 0 && dA > .02;

const p = Object.assign({}, defaults),
notes = [];
p.armColor = p.dotColor = p.staticColor = col;
// Black is what turning an outline back on in the editor shows.
p.armBorder = p.dotBorder = p.staticBorder = "#000000";
p.staticOutlineEnabled = p.armOutlineEnabled = p.dotOutlineEnabled = outline;
p.hideCrosshair = !inner;
if (inner) {
p.armOpacity = R2(CL(iA, 0, 1));
if (outline) {
p.armLength = R2(CL(em(iL + 2 * ob), 0, 3));
p.armWidth = R2(CL(em(iT + 2 * ob), .05, 2));
p.armGap = Math.round(CL((iO - ob) * k, -3, 60));
} else {
const W = Math.round(iT * k);
p.armWidth = R2(CL((W + 2 * bdFor(W, 1)) / fsH, .05, 2));
const b = bdPx(p.armWidth, 1);
p.armLength = R2(CL((Math.round(iL * k) + 2 * b) / fsH, 0, 3));
p.armGap = Math.round(CL(iO * k - b, -3, 60));
}
}
if (dot) {
const F = dZ / 21.06;
p.hideDot = false;
p.dotShape = "dot";
p.dotRound = false;
p.dotOpacity = R2(CL(dA, 0, 1));
p.dotScale = 1;
p.dotBorderWidth = outline ? .05 : 0;
if (!inner) p.armWidth = R2(.1 + F);
else {
const u = Math.max(0, p.armWidth - .1),
need = u > 0 ? F / u : 99;
/* A bigger Scale grows the dot's outline too, and Chrome rounds an outline down to whole pixels before it scales,
so an outlined dot gets its border width from its Scale (a smaller Scale, a wider border: the drawn outline
stays as wide as the arms' one). A dot bigger than the arms is made with a wider stored width and a smaller
arm Scale instead. */
if (outline ? need <= 1.15 : need <= 4) {
p.dotScale = R2(CL(need, outline ? .23 : .1, 5));
if (outline) p.dotBorderWidth = Math.min(.2, Math.ceil(Math.max(1, Math
.round(Bt / p.dotScale)) / fsH * 100) / 100);
} else if (outline) {
const wide = R2(.1 + F),
s = R2(CL(em(iT + 2 * ob) / wide, .1, 5));
p.armLength = R2(CL(em(iL + 2 * ob) / s, 0, 3));
p.armWidth = wide;
p.armScale = s;
} else {
// The scaled arms' border scales too: size them for the border at that Scale.
const wide = R2(.1 + F),
W = Math.round(iT * k),
s = R2(CL((W + 2 * bdFor(W, (W + 2 * Bt) / fsH / wide)) / fsH / wide, .1, 5)),
b = bdPx(wide * s, s);
p.armLength = R2(CL((Math.round(iL * k) + 2 * b) / fsH / s, 0, 3));
p.armWidth = wide;
p.armScale = s;
p.armGap = Math.round(CL(iO * k - b, -3, 60));
}
}
} else if (outer) {
p.hideDot = false;
p.dotShape = "still";
p.stillScale = 1;
p.staticOpacity = R2(CL(oA, 0, 1));
p.staticLength = R2(CL(em(oL + 2 * ob), 0, 3));
p.staticWidth = R2(CL(em(oT + 2 * ob), .05, 2));
p.staticGap = Math.round(CL((oO - ob) * k, 0, 60));
} else p.hideDot = true;
if (dot && outer) notes.push(
"The outer lines were left out, since the center dot takes their place.");
if (!inner && !dot && !outer) notes.push("This code shows no lines and no dot.");
Object.defineProperty(p, "__notes", {
value: notes
});
return p;
}
/* A code is a stranger's text (chat links, pasted codes): only the editor's own fields come back, each the right
kind. A key like __proto__ would reach Object.assign's setter and swap the profile's prototype. */
const _ssbXhHex = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
function _ssbXhJson(parsed) {
const bad = () => new Error("Invalid code format");
if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw bad();
const out = {};
for (const k of Object.keys(parsed)) {
if (k === "__proto__" || k === "constructor" || k === "prototype") throw bad();
if (!Object.prototype.hasOwnProperty.call(B, k)) continue;
const d = B[k];
let v = parsed[k];
if (typeof d === "number") {
if (typeof v !== "number" || !Number.isFinite(v)) throw bad();
} else if (typeof d === "boolean") {
if (v === 0 || v === 1) v = !!v;
if (typeof v !== "boolean") throw bad();
} else if (k === "dotShape") {
if (v !== "dot" && v !== "plus" && v !== "still") throw bad();
} else if (typeof v !== "string" || !_ssbXhHex.test(v)) throw bad();
out[k] = v;
}
if (!Object.keys(out).length) throw bad();
return _withDot(out);
}
function unpackCrosshair(code) {
if (!code) throw new Error("Invalid code format");
if (_ssbIsValorantCode(code)) return _ssbValorantCrosshair(code, B, window
.innerHeight);

if (code.startsWith("X-")) {
let body = code.substring(2);
// A bare X- is the default crosshair (the Default starter, and the code of an unchanged crosshair).
if (body === "") return Object.assign({}, B);
// Only key/value pairs (two letters, then base-36), at least one of them a key the editor knows.
if (!/^(?:[A-Z][a-z][0-9a-z]*)+$/.test(body)) throw new Error("Invalid code format");
let p = Object.assign({}, B),
sawDb = false,
known = 0;
let regex = /([A-Z][a-z])([0-9a-z]*)/g;
let match;
while ((match = regex.exec(body)) !== null) {
let key = match[1];
let valStr = match[2];
if (/^(?:Hc|Ac|Ab|Al|Aw|Ao|Ar|Ag|As|Hd|Ds|Dc|Dr|Db|Dw|Do|Pl|Pw|Dz|Ps|Sc|Sb|So|Sl|Sw|Sg|Se|Ae|De|Ss)$/.test(key)) known++;
// A color is base-36 RGB: past ffffff it is no color.
if (/^(?:Ac|Ab|Dc|Db|Sc|Sb)$/.test(key) && valStr && !(parseInt(valStr, 36) <= 0xffffff))
throw new Error("Invalid code format");

switch (key) {
case "Hc":
p.hideCrosshair = valStr === "1";
break;
case "Ac":
p.armColor = _ssbUnpackColor(valStr);
break;
case "Ab":
p.armBorder = _ssbUnpackColor(valStr);
break;
case "Al":
p.armLength = _ssbUnpackNum(valStr);
break;
case "Aw":
p.armWidth = _ssbUnpackNum(valStr);
break;
case "Ao":
p.armOpacity = _ssbUnpackNum(valStr);
break;
case "Ar":
p.armRotation = _ssbUnpackNum(valStr, 1);
break;
case "Ag":
p.armGap = _ssbUnpackNum(valStr, 1, 100);
break;
case "As":
p.armScale = _ssbUnpackNum(valStr);
break;

case "Hd":
p.hideDot = valStr === "1";
break;
case "Ds":
p.dotShape = valStr === "p" ? "plus" : valStr === "s" ? "still" :
"dot";
break;
case "Dc":
p.dotColor = _ssbUnpackColor(valStr);
break;
case "Dr":
p.dotRound = valStr === "1";
break;
case "Db":
p.dotBorder = _ssbUnpackColor(valStr);
sawDb = true;
break;
case "Dw":
p.dotBorderWidth = _ssbUnpackNum(valStr);
break;
case "Do":
p.dotOpacity = _ssbUnpackNum(valStr);
break;
case "Pl":
p.dotPlusLen = _ssbUnpackNum(valStr, 1);
break;
case "Pw":
p.dotPlusWidth = _ssbUnpackNum(valStr, 1);
break;
case "Dz":
p.dotScale = _ssbUnpackNum(valStr);
break;
case "Ps":
p.plusScale = _ssbUnpackNum(valStr);
break;

case "Sc":
p.staticColor = _ssbUnpackColor(valStr);
break;
case "Sb":
p.staticBorder = _ssbUnpackColor(valStr);
break;
case "So":
p.staticOpacity = _ssbUnpackNum(valStr);
break;
case "Sl":
p.staticLength = _ssbUnpackNum(valStr);
break;
case "Sw":
p.staticWidth = _ssbUnpackNum(valStr);
break;
case "Sg":
p.staticGap = _ssbUnpackNum(valStr);
break;
case "Se":
p.staticOutlineEnabled = valStr !== "0";
break;
case "Ae":
p.armOutlineEnabled = valStr !== "0";
break;
case "De":
p.dotOutlineEnabled = valStr !== "0";
break;
case "Ss":
p.stillScale = _ssbUnpackNum(valStr);
break;
}
}
if (!known) throw new Error("Invalid code format");
if (!sawDb) p.dotBorder = p.armBorder;
return p;
}

// Not base-64 JSON is a wrong code, not a fault: nothing goes to the error log for it.
const json = s => {
try {
return JSON.parse(atob(s))
} catch (e) {
return undefined
}
};
if (!code.startsWith("SSB-")) {
const parsed = json(code.trim());
if (parsed === undefined) throw new Error("Invalid code format");
return _ssbXhJson(parsed);
}

let body = code.substring(4);
if (!body.includes(".")) {
const parsed = json(body);
if (parsed !== undefined) return _ssbXhJson(parsed);
}

let p = Object.assign({}, B),
known = 0;
const bad = () => new Error("Invalid code format"),
hex = v => {
if (!_ssbXhHex.test("#" + v)) throw bad();
return "#" + v
},
fl = v => {
if (!/^-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(v)) throw bad();
const x = parseFloat(v);
if (!Number.isFinite(x)) throw bad();
return x
},
int = v => {
if (!/^-?\d+$/.test(v)) throw bad();
return parseInt(v, 10)
};
let parts = body.split(".");
parts.forEach(part => {
if (!part) return;
let key, valStr;
if (part.startsWith("ss")) {
key = "ss";
valStr = part.substring(2);
} else {
key = part.substring(0, 1);
valStr = part.substring(1);
}
if ("acblowrgshdxnpkjzfqveimss".includes(key) && key.length) known++;

switch (key) {
case "a":
p.hideCrosshair = valStr === "1";
break;
case "c":
p.armColor = hex(valStr);
break;
case "b":
p.armBorder = hex(valStr);
break;
case "l":
p.armLength = fl(valStr);
break;
case "w":
p.armWidth = fl(valStr);
break;
case "o":
p.armOpacity = fl(valStr);
break;
case "r":
p.armRotation = int(valStr);
break;
case "g":
p.armGap = int(valStr);
break;
case "s":
p.armScale = fl(valStr);
break;

case "h":
p.hideDot = valStr === "1";
break;
case "d":
p.dotShape = valStr === "p" ? "plus" : valStr === "s" ?
"still" : "dot";
break;
case "x":
p.dotColor = hex(valStr);
break;
case "n":
p.dotRound = valStr === "1";
break;
case "p":
p.dotOpacity = fl(valStr);
break;
case "k":
p.dotPlusLen = int(valStr);
break;
case "j":
p.dotPlusWidth = int(valStr);
break;
case "z":
p.dotScale = fl(valStr);
break;
case "f":
p.plusScale = fl(valStr);
break;

case "q":
p.staticColor = hex(valStr);
break;
case "v":
p.staticOpacity = fl(valStr);
break;
case "e":
p.staticLength = fl(valStr);
break;
case "t":
p.staticWidth = fl(valStr);
break;
case "i":
p.staticGap = fl(valStr);
break;
case "m":
p.staticOutlineEnabled = valStr !== "0";
break;
case "ss":
p.stillScale = fl(valStr);
break;
}
});
if (!known) throw bad();
p.dotBorder = p.armBorder;
return p;
}

  // ---- Tooltip & Mini Crosshair Renderer ----
  let initTooltip = () => {
let tooltipEl = document.createElement("div");
if (document.getElementById("ssch-global-tooltip")) return;
tooltipEl.id = "ssch-global-tooltip";
tooltipEl.style.cssText =
"position:fixed;display:none;z-index:2147483647;background:var(--ssb-surface,#ffffff);color:var(--ssb-ink,#0C576F);padding:8px 12px;border-radius:8px;border:2px solid var(--ssb-blue-hi,#2db8d4);font-family:'Nunito',system-ui,sans-serif;font-size:13px;font-weight:700;max-width:250px;box-shadow:0 4px 15px rgba(0,0,0,0.25);pointer-events:none;line-height:1.3;opacity:0;transition:opacity 0.12s cubic-bezier(0.4,0,0.2,1);";
document.body.appendChild(
tooltipEl
);
let tipFor = null,
tipMove = e => {
let t = tipFor;
if (t) {
if (!(t.contains(e.target) || t.isConnected && t.matches(":focus-visible") && t.getClientRects().length)) hide();
}
};
let show = target => {
let text = target.getAttribute("data-tooltip");
if (!text) return;
tipFor = target;
document.addEventListener("mousemove", tipMove, true);
if (document.body.lastElementChild !== tooltipEl) document.body.appendChild(tooltipEl);
tooltipEl.textContent = text;
tooltipEl.style.display = "block";
let rect = target.getBoundingClientRect();
let tooltipRect = tooltipEl.getBoundingClientRect();
let vb = sschViewBox();
let left = rect.left + (rect.width - tooltipRect.width) / 2;
let top = rect.top - tooltipRect.height - 8;
if (left < vb.left + 10) left = vb.left + 10;
if (left + tooltipRect.width > vb.left + vb.width - 10) left = vb.left + vb.width - tooltipRect.width - 10;
if (top < vb.top + 10) top = rect.bottom + 8;
top = Math.max(vb.top + 10, Math.min(top, vb.top + vb.height - tooltipRect.height -
10
));
let tz = parseFloat(getComputedStyle(tooltipEl).zoom) || 1;
tooltipEl.style.left = (left - vb.left) / tz + "px";
tooltipEl.style.top = (top - vb.top) / tz + "px";
tooltipEl.style.opacity = "1"
},
hide = () => {
tipFor = null;
document.removeEventListener("mousemove", tipMove, true);
if (tooltipEl.style.opacity === "0") return;
tooltipEl.style.opacity = "0";
let onTransitionEnd = () => {
if (tooltipEl.style.opacity === "0") tooltipEl.style.display = "none";
tooltipEl.removeEventListener("transitionend", onTransitionEnd);
};
tooltipEl.addEventListener("transitionend", onTransitionEnd)
};
document.body.addEventListener("mouseover", e => {
if (!active) return;
let target = e.target.closest("[data-tooltip]");
if (target && target.closest("#mod-crosshair-section, #mod-settings-footer, #ssch-dialog-overlay")) show(target);
});
document.body.addEventListener("mouseout", e => {
if (e.target.closest("[data-tooltip]")) hide();
});
document.addEventListener("mousedown", hide, true);
window.addEventListener("keydown", e => {
if (e.key === "Escape") hide();
}, true);
document.addEventListener("focusin", e => {
let t = e.target;
if (active && t && t.matches && t.matches("[data-tooltip]:focus-visible") && t.closest("#mod-crosshair-section, #mod-settings-footer, #ssch-dialog-overlay")) show(t);
});
document.addEventListener("focusout", e => {
let t = e.target;
if (t && t.matches && t.matches("[data-tooltip]")) hide();
})
};
function xhMini(o, budget) {
o = _withDot(o);
let n = o.armLength * o.armScale,
i = o.armWidth * o.armScale,
aw = Math.min(.05 * o.armScale, .3 * i).toFixed(4);
let r =
`position:absolute;transform-origin:50% ${-(o.armGap || 0)}px;top:${o.armGap || 0}px;left:calc(-${(i / 2).toFixed(4)}em);width:${i}em;height:${n}em;background:${o.armColor};background-clip:${o.armOutlineEnabled === false ? "padding-box" : "border-box"};border:solid ${aw}em ${o.armOutlineEnabled === false ? "transparent" : o.armBorder};opacity:${o.armOpacity};box-sizing:border-box;z-index:1;`;
let s = "";
if (!o.hideDot) {
if (o.dotShape === "still") {
let l = o.staticOutlineEnabled ? `solid 0.05em ${o.staticBorder}` : "none";
let d =
`position:absolute;transform-origin:50% -${o.staticGap}px;top:${o.staticGap}px;left:calc(-${o.staticWidth / 2}em);width:${o.staticWidth}em;height:${o.staticLength}em;background:${o.staticColor};border:${l};opacity:${o.staticOpacity};box-sizing:border-box;`;
s =
`<div style="position:absolute;top:0;left:0;width:0;height:0;transform:scale(${o.stillScale});z-index:2;"><div style="${d}transform:rotate(0deg);"></div><div style="${d}transform:rotate(90deg);"></div><div style="${d}transform:rotate(180deg);"></div><div style="${d}transform:rotate(270deg);"></div></div>`;
} else {
s = o.dotShape === "plus" ?
`<div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) scale(${o.plusScale});font-size: 24px;opacity:${o.dotOpacity};width:0;height:0;background:none;border:none;z-index:2;"><div style="position:absolute;background:${o.dotColor};top:50%;left:50%;width:${o.dotPlusWidth}px;height:${o.dotPlusLen}px;transform:translate(-50%,-50%) rotate(90deg);"></div><div style="position:absolute;background:${o.dotColor};top:50%;left:50%;width:${o.dotPlusWidth}px;height:${o.dotPlusLen}px;transform:translate(-50%,-50%);"></div></div>` :
`<div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) scale(${o.dotScale});font-size: 24px;opacity:${o.dotOpacity};box-sizing:border-box;width:${_dsz(o)}em;height:${_dsz(o)}em;background:${o.dotColor};border:solid ${_dbw(o)}em ${o.dotOutlineEnabled === false ? "transparent" : _dbc(o)};background-clip:${o.dotOutlineEnabled === false ? "padding-box" : "border-box"};border-radius:${o.dotRound ? "100%" : "0"};z-index:2;"></div>`;
}
}
let c = o.hideCrosshair ? "" :
`<div style="${r}transform:rotate(0deg);"></div><div style="${r}transform:rotate(90deg);"></div><div style="${r}transform:rotate(180deg);"></div><div style="${r}transform:rotate(270deg);"></div>`;
let extPx = 10;
if (!o.hideCrosshair) extPx = Math.max(extPx, 2 * (n * 24 + (o.armGap || 0)));
if (!o.hideDot) {
if (o.dotShape === "still") extPx = Math.max(extPx, 2 * ((o.staticGap + o.staticLength * 24) * o.stillScale));
else if (o.dotShape === "plus") extPx = Math.max(extPx, 2 * o.dotPlusLen * o.plusScale);
else extPx = Math.max(extPx, o.armWidth * 24 * o.dotScale);
}
let fit = Math.min(0.85, budget / extPx);
return `<div style="position:absolute;top:0;left:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;overflow:hidden;"><div style="position:relative;width:0;height:0;font-size: 24px;transform:rotate(${o.armRotation}deg) scale(${fit.toFixed(3)});">${c}${s}</div></div>`;
}

  // ---- Settings Tab & Crosshair Section Injection ----
  let eW = () => {
    if (betterHud()) return standDown();
    if (!active || document.hidden || document.pointerLockElement) return;
    try {
      let t = document.getElementById("settings_misc");
      if (!t || document.getElementById("mod-crosshair-section")) return;
      if (sschUI) sschUI.ensureCss();
      if (!document.getElementById("ssch-settings-style")) {
let n = document.createElement("style");
n.id = "ssch-settings-style";
n.textContent = `
.mod-tab-active .settings-content { display:none !important; }
.mod-tab-active #settings_keyboard, .mod-tab-active #settings_controller, .mod-tab-active #settings_misc { display:none !important; }

/* Crosshair tab */
#mod-crosshair-section { font-family: "Nunito", system-ui, sans-serif !important; }
#mod-crosshair-section .ch2-top { display: flex; gap: 30px; align-items: flex-start; }
#mod-crosshair-section .ch2-preview-col { flex: 1; min-width: 0; position: sticky; top: 0; z-index: 10; }
#mod-crosshair-section .ch2-preview-wrap { width: 100%; aspect-ratio: 1; border-radius: 16px; border: 2px solid rgba(12,87,111,0.35); overflow: hidden; background: #ffffff; margin-bottom: 16px; position: relative; }
#mod-crosshair-section .ch2-right-col { flex: 1; min-width: 0; }
#mod-crosshair-section .ch2-control-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 12px; }
#mod-crosshair-section .ch2-label { font-family:"Nunito", system-ui, sans-serif !important; font-size: 16px; font-weight: 700; color: var(--ssb-blue); white-space: nowrap; }
#mod-crosshair-section .ch2-control-right { display: flex; align-items: center; gap: 14px; }
#mod-crosshair-section .ch2-color { width: 54px; height: 44px; border:none !important; border-radius: 10px; padding: 0; cursor: pointer; flex-shrink: 0; background: none; }
#mod-crosshair-section .ch2-color::-webkit-color-swatch-wrapper { padding: 0; }
#mod-crosshair-section .ch2-color::-webkit-color-swatch { border: none; border-radius: 10px; }
#mod-crosshair-section .ch2-hex { width: 80px; padding: 4px 8px; border:none !important; border-radius: 10px; background: var(--ssb-surface, #ffffff) !important; color: var(--ssb-ink) !important; font-family: "Nunito", system-ui, sans-serif !important; font-size: 14px; font-weight: 700; text-align: center; outline: none; }
#mod-crosshair-section .ch2-hex:focus { border:none !important; }
#mod-crosshair-section .ch2-slider-wrap { margin-bottom: 20px; }
#mod-crosshair-section .ch2-slider-lrow { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
#mod-crosshair-section .ch2-slider { -webkit-appearance: none; width: 100%; height: 6px; border-radius: 5px; background: var(--ssb-surface, #ffffff) !important; border: 1px solid rgba(12,87,111,0.15); outline: none; cursor: pointer; }
#mod-crosshair-section .ch2-slider::-webkit-slider-thumb { -webkit-appearance: none; width: 21px !important; height: 21px !important; border-radius: 50%; background: var(--ssb-yolk) !important; border: 4.5px solid #ffffff !important; box-shadow: 0 1px 4px rgba(0,0,0,0.3); cursor: pointer; }
#mod-crosshair-section .ch2-slider::-moz-range-thumb { width: 21px !important; height: 21px !important; border-radius: 50%; background: var(--ssb-yolk) !important; border: 4.5px solid #ffffff !important; box-shadow: 0 1px 4px rgba(0,0,0,0.3); cursor: pointer; }
#mod-crosshair-section .ch2-num { width: 60px; padding: 4px 8px; border:none !important; border-radius: 10px; background: var(--ssb-surface, #ffffff) !important; color: var(--ssb-ink) !important; font-family: "Nunito", system-ui, sans-serif !important; font-size: 14px; font-weight: 700; text-align: center; outline: none; -moz-appearance: textfield; }
#mod-crosshair-section .ch2-num::-webkit-outer-spin-button, #mod-crosshair-section .ch2-num::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
#mod-crosshair-section .ch2-num:focus { border:none !important; }
#mod-crosshair-section .ch2-check-label { display: flex; align-items: center; gap: 20px; cursor: pointer; user-select: none; margin-bottom: 10px; }
#mod-crosshair-section .ch2-check-label input[type=checkbox] { position: absolute; opacity: 0; width: 0; height: 0; pointer-events: none; }
#mod-crosshair-section .ch2-check-box { width: 36px; height: 36px; border-radius: 9px; background: var(--ssb-surface, #ffffff) !important; opacity: 1 !important; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
#mod-crosshair-section .ch2-check-label input:checked ~ .ch2-check-box::after { content: ''; display: block; width: 9px; height: 18px; border: 5px solid var(--ssb-blue); border-top: none; border-left: none; transform: rotate(45deg); margin-top: -4px; }
#mod-crosshair-section .ch2-check-text { font-family:"Nunito", system-ui, sans-serif !important; font-size: 22px; font-weight: 700; color: var(--ssb-blue); line-height: 1.2; }
#mod-crosshair-section .ch2-shape-row { display: flex; gap: 16px; margin-bottom: 24px; }
#mod-crosshair-section .ch2-shape-btn { flex: 1 !important; border: none !important; border-radius: 12px !important; background: var(--ssb-card) !important; color: var(--ssb-ink) !important; font-family: "Nunito", system-ui, sans-serif !important; font-size: 16px !important; font-weight: 900 !important; text-transform: uppercase !important; letter-spacing: 0.5px !important; cursor: pointer !important; transition: all 0.1s ease !important; box-shadow: 0 4px 0 var(--ssb-card-shadow) !important; box-sizing: border-box !important; height: 50px !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; text-shadow: 0 1px 2px rgba(255,255,255,0.4) !important; }
#mod-crosshair-section .ch2-shape-btn:hover { background: var(--ssb-card-hi) !important; box-shadow: 0 4px 0 var(--ssb-card-shadow-hi) !important; transform: translateY(-1px) !important; }
#mod-crosshair-section .ch2-shape-btn:active { transform: translateY(3px) !important; box-shadow: 0 1px 0 var(--ssb-card-shadow-hi) !important; }
#mod-crosshair-section .ch2-shape-btn.active { background: var(--ssb-blue) !important; color: #ffffff !important; box-shadow: 0 4px 0 var(--ssb-ink) !important; text-shadow: 0 1px 2px rgba(0,0,0,0.3) !important; }
#mod-crosshair-section .ch2-shape-btn.active:hover { background: var(--ssb-blue-hi) !important; box-shadow: 0 4px 0 var(--ssb-blue-shadow) !important; transform: translateY(-1px) !important; }
#mod-crosshair-section .ch2-shape-btn.active:active { transform: translateY(3px) !important; box-shadow: 0 1px 0 var(--ssb-blue-shadow) !important; }
#mod-settings-section .ch2-reset-btn, #mod-crosshair-section .ch2-reset-btn { width: 100% !important; padding: 12px 24px !important; background: var(--ssb-red) !important; color: #ffffff !important; border: none !important; cursor: pointer !important; font-weight: 900 !important; font-size: 14px !important; border-radius: 12px !important; margin-top: 10px !important; font-family: "Nunito", system-ui, sans-serif !important; text-transform: uppercase !important; letter-spacing: 0.5px !important; transition: all 0.1s ease !important; box-shadow: 0 4px 0 var(--ssb-red-shadow) !important; box-sizing: border-box !important; height: 40px !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; text-shadow: 0 1px 2px rgba(0,0,0,0.3) !important; }
#mod-settings-section .ch2-reset-btn:hover, #mod-crosshair-section .ch2-reset-btn:hover { background: var(--ssb-red-hi) !important; box-shadow: 0 4px 0 var(--ssb-red-shadow-hi) !important; transform: translateY(-1px) !important; }
#mod-settings-section .ch2-reset-btn:active, #mod-crosshair-section .ch2-reset-btn:active { transform: translateY(3px) !important; box-shadow: 0 1px 0 var(--ssb-red-shadow-hi) !important; }
#mod-crosshair-section .ch2-profile-select { background: transparent !important; border: none !important; color: var(--ssb-ink) !important; font-size: 13px !important; font-weight: 700 !important; font-family: "Nunito", system-ui, sans-serif !important; cursor: pointer !important; padding: 2px 4px !important; outline: none !important; width: 100% !important; min-width: 0 !important; text-overflow: ellipsis !important; white-space: nowrap !important; overflow: hidden !important; }
#mod-crosshair-section .ch2-icon-bar { display: flex !important; align-items: center !important; gap: 5px !important; background: rgba(255,255,255,0.18) !important; border-radius: 10px !important; padding: 5px 10px !important; margin-bottom: 8px !important; box-shadow: 0 2px 8px rgba(0,0,0,0.08) !important; border: 1.5px solid rgba(14,118,151,0.2) !important; flex-wrap: nowrap !important; width: 100% !important; box-sizing: border-box !important; overflow: visible !important; }
#mod-crosshair-section .ch2-icon-divider { width: 1.5px !important; height: 22px !important; background: rgba(14,118,151,0.3) !important; margin: 0 3px !important; flex-shrink: 0 !important; border-radius: 1px !important; }
#mod-crosshair-section .ch2-icon-select-wrap { display: flex !important; align-items: center !important; flex: 1 !important; min-width: 60px !important; overflow: hidden !important; }
#mod-crosshair-section .ch2-icon-btn { width: 30px !important; height: 30px !important; border: none !important; background: var(--ssb-blue) !important; border-radius: 8px !important; cursor: pointer !important; color: #ffffff !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; transition: all 0.1s ease !important; flex-shrink: 0 !important; padding: 0 !important; box-shadow: 0 2.5px 0 var(--ssb-ink) !important; overflow: visible !important; }
#mod-crosshair-section .ch2-icon-btn svg { display: block !important; pointer-events: none !important; filter: drop-shadow(0 1px 1px rgba(0,0,0,0.25)) !important; }
#mod-crosshair-section .ch2-icon-btn:hover { background: var(--ssb-blue-hi) !important; box-shadow: 0 2.5px 0 var(--ssb-blue-shadow) !important; transform: translateY(-1px) !important; }
#mod-crosshair-section .ch2-icon-btn:active { transform: translateY(2px) !important; box-shadow: 0 0.5px 0 var(--ssb-blue-shadow) !important; }
#mod-crosshair-section .ch2-icon-btn.danger { background: var(--ssb-red) !important; box-shadow: 0 2.5px 0 var(--ssb-red-shadow) !important; }
#mod-crosshair-section .ch2-icon-btn.danger:hover { background: var(--ssb-red-hi) !important; box-shadow: 0 2.5px 0 var(--ssb-red-shadow-hi) !important; transform: translateY(-1px) !important; }
#mod-crosshair-section .ch2-icon-btn.danger:active { transform: translateY(2px) !important; box-shadow: 0 0.5px 0 var(--ssb-red-shadow-hi) !important; }
/* Frosted-Glass Card Modules */
#mod-crosshair-section .ch2-group-card {
background: rgba(255, 255, 255, 0.28) !important;
border: 1.5px solid rgba(14, 118, 151, 0.15) !important;
border-radius: 14px !important;
padding: 20px !important;
margin-bottom: 16px !important;
box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06) !important;
box-sizing: border-box !important;
}
#mod-crosshair-section .ch2-group-card .ch2-card-title {
font-family: "Sigmar One", sans-serif !important;
font-size: 16px !important;
color: var(--ssb-ink) !important;
text-transform: uppercase !important;
margin-top: 0 !important;
margin-bottom: 14px !important;
letter-spacing: 0.5px !important;
display: flex !important;
justify-content: space-between !important;
align-items: center !important;
}
#mod-crosshair-section .ch2-collapse-body {
overflow: hidden !important;
transition: max-height 0.35s ease, opacity 0.25s ease !important;
opacity: 1 !important;
}
#mod-crosshair-section .ch2-collapse-body.collapsed {
max-height: 0 !important;
opacity: 0 !important;
pointer-events: none !important;
}

#mod-settings-section .ch2-profile-btn, #mod-crosshair-section .ch2-profile-btn { flex: 1 !important; padding: 0 10px !important; border: none !important; border-radius: 10px !important; background: var(--ssb-blue) !important; color: #ffffff !important; font-family: "Nunito", system-ui, sans-serif !important; font-size: 14px !important; font-weight: 900 !important; text-transform: uppercase !important; letter-spacing: 0.5px !important; cursor: pointer !important; transition: all 0.1s ease !important; box-shadow: 0 3px 0 var(--ssb-ink) !important; box-sizing: border-box !important; height: 40px !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; text-shadow: 0 1px 2px rgba(0,0,0,0.3) !important; }
#mod-settings-section .ch2-profile-btn:hover, #mod-crosshair-section .ch2-profile-btn:hover { background: var(--ssb-blue-hi) !important; box-shadow: 0 4px 0 var(--ssb-blue-shadow) !important; transform: translateY(-1px) !important; }
#mod-settings-section .ch2-profile-btn:active, #mod-crosshair-section .ch2-profile-btn:active { transform: translateY(3px) !important; box-shadow: 0 1px 0 var(--ssb-blue-shadow) !important; }
#mod-settings-section .ch2-profile-btn.danger, #mod-crosshair-section .ch2-profile-btn.danger { background: var(--ssb-red) !important; box-shadow: 0 4px 0 var(--ssb-red-shadow) !important; }
#mod-settings-section .ch2-profile-btn.danger:hover, #mod-crosshair-section .ch2-profile-btn.danger:hover { background: var(--ssb-red-hi) !important; box-shadow: 0 4px 0 var(--ssb-red-shadow-hi) !important; transform: translateY(-1px) !important; }
#mod-settings-section .ch2-profile-btn.danger:active, #mod-crosshair-section .ch2-profile-btn.danger:active { transform: translateY(3px) !important; box-shadow: 0 1px 0 var(--ssb-red-shadow-hi) !important; }
#mod-settings-section input[type="file"], #mod-crosshair-section input[type="file"] { display: none !important; }
/* MODS / CROSSHAIR labels: sized like the native tab text (follows the UI scale), and capped by the tab strip's width
(cqw = 1% of the strip, which holds five tabs) so CROSSHAIR always fits its tab at any resolution or zoom.
The game gives .ss_bigtab a min-width of 8em (em follows screen height), so five tabs overflowed the dialog on
wider-than-tall screens; all five tabs share the strip equally and may shrink below it. */
.mod-tab-strip { container-type: inline-size; }
.mod-tab-strip > * { flex: 1 1 0 !important; min-width: 0 !important; }
.mod-tab-label { font-size: min(calc(16px * var(--ssch-ui-scale, 1)), 2.2cqw) !important; line-height: 1; white-space: nowrap; letter-spacing: 0.02em; }
.mod-tab-label { opacity: 0.4; transition: opacity 0.15s; }
#mod-settings-tab:hover .mod-tab-label, #mod-crosshair-tab:hover .mod-tab-label { opacity: 0.75; }
#mod-settings-tab.mod-tab-is-active .mod-tab-label, #mod-crosshair-tab.mod-tab-is-active .mod-tab-label { opacity: 1; }
.mod-native-dim { opacity: 0.45 !important; transition: opacity 0.15s; }

#popupInnards.mod-tab-active {
--pm-glass: var(--ssb-glass, rgba(255,255,255,0.24)); --pm-glass-hi: var(--ssb-glass-hi, rgba(255,255,255,0.42)); --pm-edge: var(--ssb-glass-edge, rgba(255,255,255,0.5));
--pm-sub: color-mix(in srgb, var(--ssb-ink) 72%, transparent); --pm-lift: 0 10px 26px rgba(8,62,84,0.16);
--pm-orange: linear-gradient(180deg,#ffb23f 0%,#ff961d 100%); --pm-orange-edge: #cf700c;
--pm-line: color-mix(in srgb, var(--ssb-ink) 10%, transparent); --pm-field: var(--ssb-surface-tint, rgba(255,255,255,0.72));
}
:is(#popupInnards.mod-tab-active:has(> #mod-settings-section:not([style*="display: none"])) > #mod-top-bar, #popupInnards.mod-tab-active:has(> #mod-settings-section:not([style*="display: none"])) > #mod-settings-section.ssb-paged, #popupInnards > #mod-crosshair-section :is(.ch2-right-col, .ch2-top)) { scrollbar-width:auto !important; scrollbar-color:auto !important; }
:is(#popupInnards.mod-tab-active:has(> #mod-settings-section:not([style*="display: none"])) > #mod-top-bar, #popupInnards.mod-tab-active:has(> #mod-settings-section:not([style*="display: none"])) > #mod-settings-section.ssb-paged, #popupInnards > #mod-crosshair-section :is(.ch2-right-col, .ch2-top))::-webkit-scrollbar { width:6px; height:6px; }
:is(#popupInnards.mod-tab-active:has(> #mod-settings-section:not([style*="display: none"])) > #mod-top-bar, #popupInnards.mod-tab-active:has(> #mod-settings-section:not([style*="display: none"])) > #mod-settings-section.ssb-paged, #popupInnards > #mod-crosshair-section :is(.ch2-right-col, .ch2-top))::-webkit-scrollbar-track { background:transparent; }
:is(#popupInnards.mod-tab-active:has(> #mod-settings-section:not([style*="display: none"])) > #mod-top-bar, #popupInnards.mod-tab-active:has(> #mod-settings-section:not([style*="display: none"])) > #mod-settings-section.ssb-paged, #popupInnards > #mod-crosshair-section :is(.ch2-right-col, .ch2-top))::-webkit-scrollbar-thumb { border-radius:999px; background:rgba(12,87,111,0.28); }
:is(#popupInnards.mod-tab-active:has(> #mod-settings-section:not([style*="display: none"])) > #mod-top-bar, #popupInnards.mod-tab-active:has(> #mod-settings-section:not([style*="display: none"])) > #mod-settings-section.ssb-paged, #popupInnards > #mod-crosshair-section :is(.ch2-right-col, .ch2-top))::-webkit-scrollbar-thumb:hover { background:rgba(12,87,111,0.5); }
@supports not selector(::-webkit-scrollbar) {
:is(#popupInnards.mod-tab-active:has(> #mod-settings-section:not([style*="display: none"])) > #mod-top-bar, #popupInnards.mod-tab-active:has(> #mod-settings-section:not([style*="display: none"])) > #mod-settings-section.ssb-paged, #popupInnards > #mod-crosshair-section :is(.ch2-right-col, .ch2-top)) { scrollbar-width:thin !important; scrollbar-color:rgba(12,87,111,0.35) transparent !important; }
}

/* Scrolling lists fade out at an edge only while there's more to scroll that way (scroll-driven where supported;
elsewhere they don't fade). The Crosshair settings get the same rule further down. */
@property --pm-fade-t { syntax:"<length>"; inherits:false; initial-value:0px; }
@property --pm-fade-b { syntax:"<length>"; inherits:false; initial-value:0px; }
@keyframes pm-fade { 0% { --pm-fade-t:0px; --pm-fade-b:22px; } 6%, 94% { --pm-fade-t:22px; --pm-fade-b:22px; } 100% { --pm-fade-t:22px; --pm-fade-b:0px; } }
@supports (animation-timeline: scroll()) {
#popupInnards > #mod-settings-footer { display:none !important; }
:is(#popupInnards.mod-tab-active:has(> #mod-settings-section:not([style*="display: none"])), #popupInnards.mod-tab-active:has(> #mod-crosshair-section:not([style*="display: none"]))) > #mod-settings-footer {
grid-column:1 / -1; grid-row:2; zoom:var(--ssch-ui-scale, 1);
display:flex !important; flex-wrap:nowrap; align-items:center; justify-content:flex-start !important; gap:12px !important;
margin:0 !important; padding:9px 14px !important; min-width:0;
border:1px solid var(--pm-edge) !important; border-radius:16px;
background:var(--ssb-surface-soft, linear-gradient(180deg, rgba(232,249,254,0.72), rgba(210,241,251,0.82)));
box-shadow:inset 0 1px 0 var(--pm-edge), 0 8px 22px rgba(8,62,84,0.12);
}
:is(#popupInnards.mod-tab-active:has(> #mod-settings-section:not([style*="display: none"])), #popupInnards.mod-tab-active:has(> #mod-crosshair-section:not([style*="display: none"]))) > #mod-settings-footer .mod-footer-version {
display:inline-flex; align-items:center; gap:8px; min-width:0; overflow:hidden; white-space:nowrap; text-overflow:ellipsis;
font-size:14px !important; font-weight:900; color:var(--ssb-ink); text-decoration:none;
}
:is(#popupInnards.mod-tab-active:has(> #mod-settings-section:not([style*="display: none"])), #popupInnards.mod-tab-active:has(> #mod-crosshair-section:not([style*="display: none"]))) > #mod-settings-footer .mod-footer-version::before {
content:""; flex:none; width:18px; height:18px; border-radius:50%;
background:radial-gradient(circle at 50% 50%, #ffb000 0 36%, #ff9800 37% 40%, #fff 42% 100%);
box-shadow:0 0 0 1.5px rgba(12,87,111,0.22), 0 1px 3px rgba(8,62,84,0.25);
}
:is(#popupInnards.mod-tab-active:has(> #mod-settings-section:not([style*="display: none"])), #popupInnards.mod-tab-active:has(> #mod-crosshair-section:not([style*="display: none"]))) > #mod-settings-footer .mod-footer-version:hover { color:var(--ssb-blue); text-decoration:underline; }
:is(#popupInnards.mod-tab-active:has(> #mod-settings-section:not([style*="display: none"])), #popupInnards.mod-tab-active:has(> #mod-crosshair-section:not([style*="display: none"]))) > #mod-settings-footer .mod-footer-mid { margin-left:auto; flex-wrap:nowrap; }
:is(#popupInnards.mod-tab-active:has(> #mod-settings-section:not([style*="display: none"])), #popupInnards.mod-tab-active:has(> #mod-crosshair-section:not([style*="display: none"]))) > #mod-settings-footer .mod-footer-btn { height:30px; border-width:2px; border-radius:9px; background:var(--ssb-surface-tint, rgba(255,255,255,0.7)); font-size:13px !important; box-shadow:0 1px 0 var(--pm-edge) inset, 0 2px 5px rgba(8,62,84,0.1); }
:is(#popupInnards.mod-tab-active:has(> #mod-settings-section:not([style*="display: none"])), #popupInnards.mod-tab-active:has(> #mod-crosshair-section:not([style*="display: none"]))) > #mod-settings-footer .mod-footer-btn:hover { background:var(--ssb-surface, #fff); }
:is(#popupInnards.mod-tab-active:has(> #mod-settings-section:not([style*="display: none"])), #popupInnards.mod-tab-active:has(> #mod-crosshair-section:not([style*="display: none"]))) > #mod-settings-footer #ssb-update-status, :is(#popupInnards.mod-tab-active:has(> #mod-settings-section:not([style*="display: none"])), #popupInnards.mod-tab-active:has(> #mod-crosshair-section:not([style*="display: none"]))) > #mod-settings-footer #ssb-update-status .ssb-upd-go { font-size:13px !important; }
:is(#popupInnards.mod-tab-active:has(> #mod-settings-section:not([style*="display: none"])), #popupInnards.mod-tab-active:has(> #mod-crosshair-section:not([style*="display: none"]))) > #mod-settings-footer > a { flex:none; font-size:13px !important; font-weight:900; white-space:nowrap; }
/* ---- CROSSHAIR tab: preview + profiles in a frosted panel, settings laid out like a MODS page ---- */
#popupInnards.mod-tab-active:has(> #mod-crosshair-section:not([style*="display: none"])) { display:grid !important; grid-template-columns:minmax(0, 1fr); grid-template-rows:minmax(0, 1fr) auto; gap:12px; }
/* Like the MODS list, the tab reaches 14px past the footer on the right, where the settings' scrollbar sits. */
#popupInnards.mod-tab-active:has(> #mod-crosshair-section:not([style*="display: none"])) > #mod-crosshair-section { grid-column:1; grid-row:1; min-height:0; height:100%; max-height:none !important; margin-right:-14px; overflow:visible !important; padding:0 !important; }
#popupInnards > #mod-crosshair-section .ch2-top { display:flex !important; flex-direction:row !important; align-items:stretch !important; gap:18px !important; height:100% !important; min-height:0; }
#popupInnards > #mod-crosshair-section.pm-enter .ch2-preview-col, #popupInnards > #mod-crosshair-section.pm-enter .ch2-right-col { animation:pm-in 0.22s ease-out both; }
#popupInnards > #mod-crosshair-section.pm-enter .ch2-right-col { animation-delay:0.04s; }

/* Left: one frosted panel like the MODS sidebar. It doesn't scroll: the preview takes the height that's left. */
#popupInnards > #mod-crosshair-section .ch2-preview-col {
flex:0 0 38% !important; min-width:0; position:static !important; display:flex !important; flex-direction:column;
overflow-x:hidden !important; overflow-y:auto !important; scrollbar-width:none !important; box-sizing:border-box; padding:14px !important;
border:1px solid var(--pm-edge); border-radius:18px; background:linear-gradient(180deg, var(--pm-glass-hi), var(--pm-glass));
box-shadow:inset 0 1px 0 var(--pm-edge), var(--pm-lift);
}
#popupInnards > #mod-crosshair-section .ch2-preview-col::-webkit-scrollbar { display:none; }
#popupInnards > #mod-crosshair-section .ch2-preview-col .ch2-group-card { margin:0 !important; padding:0 !important; border:0 !important; border-radius:0 !important; background:none !important; box-shadow:none !important; }
#popupInnards > #mod-crosshair-section .ch2-preview-col .ch2-card-preview { flex:1 1 auto; min-height:0; display:flex; flex-direction:column; }
#popupInnards > #mod-crosshair-section .ch2-preview-col .ch2-card-profiles { flex:none; margin-top:14px !important; padding-top:14px !important; border-top:1px solid var(--pm-line) !important; }
/* Group labels: small caps that name the groups without competing with the settings */
#popupInnards > #mod-crosshair-section .ch2-preview-col .ch2-card-title {
display:block !important; flex:none; min-height:0; margin:0 0 8px !important; padding:0 !important; border:0 !important;
font-family:"Nunito",system-ui,sans-serif !important; font-size:12px !important; font-weight:900 !important; letter-spacing:1px !important; line-height:1.2 !important;
text-transform:uppercase !important; color:var(--ssb-ink) !important;
}
#popupInnards > #mod-crosshair-section .ch2-preview-wrap {
flex:1 1 auto; min-height:110px; height:auto !important; max-height:280px; aspect-ratio:auto !important; margin:0 !important; box-sizing:border-box;
border:1px solid rgba(12,87,111,0.16) !important; border-radius:14px !important; box-shadow:inset 0 0 0 1px rgba(255,255,255,0.45), 0 6px 16px rgba(8,62,84,0.12);
}
/* Background: the presets and the custom color share one white field (one setting, one place) */
#popupInnards > #mod-crosshair-section .ch2-card-preview .ch2-control-row { flex:none; flex-wrap:wrap; container-type:inline-size; margin:10px 0 0 !important; padding:0 !important; }
#popupInnards > #mod-crosshair-section .ch2-card-preview .ch2-control-right { margin-left:auto; }
/* too narrow for one line: the field goes under the label at full width, so both edges line up with the preview */
@container (max-width:316px) {
#popupInnards > #mod-crosshair-section .ch2-card-preview .ch2-control-right { flex:1 1 100%; margin-left:0; }
#popupInnards > #mod-crosshair-section .ch2-card-preview .ch2-hex { flex:1 1 auto; min-width:0; padding-left:8px !important; text-align:left !important; }
}
#popupInnards > #mod-crosshair-section .ch2-bg-swatches { flex:none; gap:5px; margin:0 4px 0 2px; padding-right:8px; border-right:1px solid rgba(12,87,111,0.14); }
#popupInnards > #mod-crosshair-section .ch2-bg-swatch { width:18px !important; height:18px !important; border:2px solid #fff !important; box-shadow:0 0 0 1px rgba(12,87,111,0.32) !important; }
#popupInnards > #mod-crosshair-section .ch2-bg-swatch.on { box-shadow:0 0 0 2px #ff981f !important; }

/* Profiles: label with a Gallery button beside it (a secondary button, like the footer's), quick picker, toolbar */
#popupInnards > #mod-crosshair-section .ch2-card-profiles { display:grid !important; grid-template-columns:minmax(0, 1fr) auto; grid-template-areas:"title gal" "mini mini" "bar bar"; align-items:center; }
#popupInnards > #mod-crosshair-section .ch2-card-profiles > .ch2-card-title { grid-area:title; margin:0 !important; }
#popupInnards > #mod-crosshair-section .ch2-card-profiles > .ch2-mini-row { grid-area:mini; }
#popupInnards > #mod-crosshair-section .ch2-card-profiles > .ch2-icon-bar { grid-area:bar; }
/* Profile tools: the toolbar and Undo / Redo / Revert share one white panel, split by an inset hairline. The second
row uses the toolbar's own button look (transparent, blue glyph, tinted on hover), so both rows line up. */
#popupInnards > #mod-crosshair-section .ch2-card-profiles > .ch2-prof-tools { grid-area:bar; min-width:0; margin:10px 0 0; border:1px solid var(--pm-edge); border-radius:14px; background:var(--ssb-surface-tint, linear-gradient(180deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.52) 100%)); box-shadow:inset 0 1px 0 var(--pm-edge), inset 0 -1px 0 var(--pm-line), 0 1px 2px rgba(8,62,84,0.12), 0 8px 18px rgba(8,62,84,0.16); }
#popupInnards > #mod-crosshair-section .ch2-prof-tools > .ch2-icon-bar { margin:0 !important; border-radius:13px 13px 0 0 !important; background:transparent !important; box-shadow:none !important; }
#popupInnards > #mod-crosshair-section .ch2-hist-row { position:relative; display:flex; align-items:center; gap:2px; height:40px; padding:0 4px; box-sizing:border-box; container-type:inline-size; }
#popupInnards > #mod-crosshair-section .ch2-hist-row::before { content:""; position:absolute; top:0; left:10px; right:10px; height:1px; background:linear-gradient(90deg, rgba(14,118,151,0), rgba(14,118,151,0.24) 16%, rgba(14,118,151,0.24) 84%, rgba(14,118,151,0)); box-shadow:0 1px 0 rgba(255,255,255,0.75); }
#popupInnards > #mod-crosshair-section .ch2-hist-btn { position:relative; flex:1 1 0 !important; min-width:0 !important; width:auto !important; height:30px !important; margin:0 !important; padding:0 6px !important; box-sizing:border-box !important;
display:inline-flex !important; align-items:center !important; justify-content:center !important; gap:6px !important; border:0 !important; border-radius:9px !important; background:transparent !important; box-shadow:none !important;
color:var(--ssb-blue) !important; font-family:"Nunito", system-ui, sans-serif !important; font-size:13px !important; font-weight:800 !important; letter-spacing:0.1px !important; line-height:1 !important; text-transform:none !important; text-shadow:none !important;
white-space:nowrap !important; cursor:pointer !important; transform:none !important; transition:background-color 0.12s, color 0.12s; }
#popupInnards > #mod-crosshair-section .ch2-hist-btn > svg { flex:none; display:block; pointer-events:none; }
#popupInnards > #mod-crosshair-section .ch2-hist-btn > span { min-width:0; overflow:hidden; text-overflow:ellipsis; font-size:inherit !important; }
#popupInnards > #mod-crosshair-section .ch2-hist-btn + .ch2-hist-btn::before { content:""; position:absolute; left:-1.5px; top:8px; bottom:8px; width:1px; background:rgba(14,118,151,0.18); transition:opacity 0.12s; }
#popupInnards > #mod-crosshair-section .ch2-hist-btn:hover:not(:disabled) { background:rgba(14,118,151,0.12) !important; color:var(--ssb-ink) !important; }
#popupInnards > #mod-crosshair-section .ch2-hist-btn:active:not(:disabled) { background:rgba(14,118,151,0.2) !important; }
#popupInnards > #mod-crosshair-section .ch2-hist-btn:hover:not(:disabled)::before, #popupInnards > #mod-crosshair-section .ch2-hist-btn:hover:not(:disabled) + .ch2-hist-btn::before { opacity:0; }
#popupInnards > #mod-crosshair-section .ch2-hist-btn:disabled { color:rgba(14,118,151,0.36) !important; cursor:default !important; }
#popupInnards > #mod-crosshair-section .ch2-hist-btn:focus-visible { outline:2px solid var(--ssb-focus) !important; outline-offset:-2px !important; }
/* too narrow for the words: icons only (the tooltips still name them) */
@container (max-width:220px) { #popupInnards > #mod-crosshair-section .ch2-hist-btn > span { display:none; } }
#popupInnards > #mod-crosshair-section #ch2-open-gallery-btn {
grid-area:gal; flex-direction:row !important; justify-content:center !important; width:auto !important; height:30px !important; margin:0 !important; padding:0 5px 0 9px !important; gap:6px !important;
border:0 !important; border-radius:9px !important; background:var(--ssb-yolk) !important;
box-shadow:inset 0 1px 0 rgba(255,255,255,0.35), 0 2px 0 var(--ssb-yolk-shadow), 0 4px 8px rgba(211,84,0,0.25) !important; color:#fff !important; transform:none !important;
font-size:13px !important; font-weight:900 !important; letter-spacing:0.1px !important; text-transform:none !important; text-shadow:0 1px 2px rgba(0,0,0,0.3) !important; transition:background-color 0.12s, box-shadow 0.12s;
}
#popupInnards > #mod-crosshair-section #ch2-open-gallery-btn::before { content:""; flex:none; width:14px; height:14px; background:#fff; -webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='3' width='7.5' height='7.5' rx='1.5'/%3E%3Crect x='13.5' y='3' width='7.5' height='7.5' rx='1.5'/%3E%3Crect x='3' y='13.5' width='7.5' height='7.5' rx='1.5'/%3E%3Crect x='13.5' y='13.5' width='7.5' height='7.5' rx='1.5'/%3E%3C/svg%3E") center / contain no-repeat; mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='3' width='7.5' height='7.5' rx='1.5'/%3E%3Crect x='13.5' y='3' width='7.5' height='7.5' rx='1.5'/%3E%3Crect x='3' y='13.5' width='7.5' height='7.5' rx='1.5'/%3E%3Crect x='13.5' y='13.5' width='7.5' height='7.5' rx='1.5'/%3E%3C/svg%3E") center / contain no-repeat; }
#popupInnards > #mod-crosshair-section #ch2-open-gallery-btn::after { content:attr(data-count); min-width:18px; height:18px; padding:0 5px; box-sizing:border-box; border-radius:999px; background:rgba(255,255,255,0.3); color:#fff; font-size:11px; font-weight:900; line-height:18px; text-align:center; }
#popupInnards > #mod-crosshair-section #ch2-open-gallery-btn:hover { background:var(--ssb-yolk-hi) !important; }
#popupInnards > #mod-crosshair-section #ch2-open-gallery-btn:active { transform:translateY(1px) !important; box-shadow:inset 0 1px 0 rgba(255,255,255,0.35), 0 1px 0 var(--ssb-yolk-shadow) !important; }
#popupInnards > #mod-crosshair-section .ch2-mini-row { margin:10px 0 0 !important; }
#popupInnards > #mod-crosshair-section .ch2-mini-tile { border:2px solid #fff !important; border-radius:10px !important; box-shadow:0 2px 6px rgba(8,62,84,0.16) !important; transition:transform 0.12s, box-shadow 0.12s; }
#popupInnards > #mod-crosshair-section .ch2-mini-tile.selected { box-shadow:0 0 0 2.5px #ff981f, 0 4px 10px rgba(247,147,30,0.35) !important; }
#popupInnards > #mod-crosshair-section .ch2-mini-more { border:2px solid var(--pm-edge) !important; border-radius:10px !important; background:var(--ssb-surface-tint, rgba(255,255,255,0.55)) !important; box-shadow:0 2px 6px rgba(8,62,84,0.16) !important; color:var(--ssb-ink) !important; text-shadow:none !important; }
#popupInnards > #mod-crosshair-section .ch2-mini-more:hover { background:var(--ssb-surface, #fff) !important; }
#popupInnards > #mod-crosshair-section .ch2-icon-bar {
height:42px; margin:10px 0 0 !important; padding:0 6px 0 4px !important; gap:2px !important; box-sizing:border-box !important; border:0 !important; border-radius:12px !important;
background:var(--ssb-surface-tint, linear-gradient(180deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.52) 100%)) !important; box-shadow:inset 0 1px 0 var(--pm-edge), inset 0 -1px 0 var(--pm-line), 0 1px 2px rgba(8,62,84,0.12), 0 8px 18px rgba(8,62,84,0.16) !important;
}
#popupInnards > #mod-crosshair-section .ch2-profile-select { height:34px; padding:0 4px 0 8px !important; font-size:14px !important; font-weight:800 !important; }
#popupInnards > #mod-crosshair-section .ch2-icon-divider { height:20px !important; margin:0 4px !important; background:rgba(14,118,151,0.18) !important; }
#popupInnards > #mod-crosshair-section .ch2-icon-btn { width:30px !important; height:30px !important; border-radius:9px !important; background:transparent !important; box-shadow:none !important; color:var(--ssb-blue) !important; transform:none !important; }
#popupInnards > #mod-crosshair-section .ch2-icon-btn svg { filter:none !important; }
#popupInnards > #mod-crosshair-section .ch2-icon-btn:hover { background:rgba(14,118,151,0.12) !important; color:var(--ssb-ink) !important; }
#popupInnards > #mod-crosshair-section .ch2-icon-btn.danger, #popupInnards > #mod-crosshair-section .ch2-icon-btn.danger:hover { color:var(--ssb-red) !important; box-shadow:none !important; }
#popupInnards > #mod-crosshair-section .ch2-icon-btn.danger:hover { background:rgba(216,39,39,0.1) !important; }

/* Right: the settings in a scrolling column, laid out like a MODS page: a heading with a subtitle, then a glass list */
/* (6px of bottom padding for the Reset button's shadow reaches into the gap above the footer, so the button's
bottom edge still lines up with the panel on the left; 6px on the left, pulled back the same way, keeps the
Reset button's focus ring whole) */
#popupInnards > #mod-crosshair-section .ch2-right-col {
flex:1 1 0 !important; min-width:0; display:flex !important; flex-direction:column !important; gap:12px !important;
overflow-y:auto !important; box-sizing:border-box; margin-bottom:-6px; margin-left:-6px; padding:0 8px 6px 6px !important; scrollbar-gutter:stable;
}
#popupInnards > #mod-crosshair-section .ch2-right-col > * { flex-shrink:0; }
@supports (animation-timeline: scroll()) {
#popupInnards > #mod-crosshair-section .ch2-right-col {
-webkit-mask-image:linear-gradient(to bottom, transparent, #000 var(--pm-fade-t), #000 calc(100% - var(--pm-fade-b)), transparent);
mask-image:linear-gradient(to bottom, transparent, #000 var(--pm-fade-t), #000 calc(100% - var(--pm-fade-b)), transparent);
animation:pm-fade linear both; animation-timeline:scroll(self);
}
}
/* the cards hold a heading and a list; only the list (and the Enable card) is glass, like a MODS card */
#popupInnards > #mod-crosshair-section .ch2-right-col .ch2-group-card { margin:0 !important; padding:0 !important; border:0 !important; border-radius:0 !important; background:none !important; box-shadow:none !important; }
#popupInnards > #mod-crosshair-section .ch2-right-col :is(.ch2-card-enable, .ch2-card-list) {
border:1px solid var(--pm-edge) !important; border-radius:14px !important; background:var(--pm-glass) !important;
box-shadow:inset 0 1px 0 rgba(255,255,255,0.5), 0 2px 6px rgba(8,62,84,0.06) !important;
}
#popupInnards > #mod-crosshair-section .ch2-card-list { padding:0 14px; }
#popupInnards > #mod-crosshair-section .ch2-controls-container { margin-top:10px !important; }
#popupInnards > #mod-crosshair-section .ch2-controls-container > .ch2-group-card + .ch2-group-card { margin-top:22px !important; }

/* Headings: the MODS page heading (Sigmar One, a subtitle underneath, a hairline), no icons */
#popupInnards > #mod-crosshair-section .ch2-right-col .ch2-card-title {
display:block !important; margin:0 0 14px !important; padding:0 0 12px !important; border-bottom:1px solid rgba(12,87,111,0.14) !important;
font-family:"Sigmar One",sans-serif !important; font-size:22px !important; font-weight:normal !important; letter-spacing:0.5px !important; line-height:1.1 !important;
text-transform:uppercase !important; color:var(--ssb-ink) !important;
}
#popupInnards > #mod-crosshair-section .ch2-right-col .ch2-card-title::after, #popupInnards > #mod-crosshair-section .ch2-gallery-hint {
display:block; margin:5px 0 0 !important; font-family:"Nunito",system-ui,sans-serif !important; font-size:13.5px !important; font-weight:700 !important;
letter-spacing:0 !important; line-height:1.3; text-transform:none !important; color:var(--pm-sub) !important;
}
#popupInnards > #mod-crosshair-section .ch2-card-arms > .ch2-card-title::after { content:"Color, size and angle of the four arms."; }
#popupInnards > #mod-crosshair-section .ch2-card-dot > .ch2-card-title::after { content:"The dot, plus or still cross in the middle."; }

/* Rows: one line each, a hairline between them, every control ending on the same right edge */
#popupInnards > #mod-crosshair-section .ch2-right-col :is(.ch2-check-label, .ch2-control-row, .ch2-slider-wrap) { box-sizing:border-box; min-height:52px; margin:0 !important; padding:8px 0 !important; border-top:1px solid var(--pm-line) !important; }
#popupInnards > #mod-crosshair-section .ch2-card-list > :first-child { border-top:0 !important; }
#popupInnards > #mod-crosshair-section .ch2-card-dot .ch2-collapse-body { border-top:1px solid var(--pm-line); }
/* An open row group doesn't clip, so the focus ring of a box, color field or switch at a row's right end stays
whole. It still clips while it folds (the inline max-height) and while it's folded. flow-root keeps the layout. */
#popupInnards > #mod-crosshair-section .ch2-collapse-body:not(.collapsed):not([style*="max-height"]) { overflow:visible !important; display:flow-root; }
#popupInnards > #mod-crosshair-section :is(.ch2-label, .ch2-check-text) { font-size:15px !important; font-weight:800 !important; line-height:1.25; color:var(--ssb-ink) !important; }

/* Checkboxes: the MODS toggle switch, on the right */
#popupInnards > #mod-crosshair-section .ch2-check-label { gap:14px !important; justify-content:space-between; }
#popupInnards > #mod-crosshair-section .ch2-check-text { order:0; flex:1 1 auto; min-width:0; }
#popupInnards > #mod-crosshair-section .ch2-check-box {
order:1; position:relative; width:46px !important; height:26px !important; border-radius:999px !important;
background:rgba(12,87,111,0.22) !important; box-shadow:inset 0 2px 4px rgba(8,62,84,0.28); transition:background 0.18s, box-shadow 0.18s;
}
#popupInnards > #mod-crosshair-section .ch2-check-box::after {
content:"" !important; display:block !important; position:absolute; top:3px; left:3px; width:20px !important; height:20px !important; margin:0 !important;
border:0 !important; border-radius:50%; background:#fff; box-shadow:0 2px 5px rgba(0,0,0,0.25); transform:none !important; transition:transform 0.2s cubic-bezier(0.3,1.4,0.6,1);
}
#popupInnards > #mod-crosshair-section .ch2-check-label input:checked ~ .ch2-check-box { background:var(--pm-orange) !important; box-shadow:inset 0 1px 2px rgba(0,0,0,0.15), 0 0 0 1px var(--pm-orange-edge); }
#popupInnards > #mod-crosshair-section .ch2-check-label input:checked ~ .ch2-check-box::after { transform:translateX(20px) !important; }

/* Colors: swatch and hex share one white field, like the MODS number boxes */
#popupInnards > #mod-crosshair-section .ch2-control-right { flex-wrap:nowrap !important; gap:2px !important; height:36px; box-sizing:border-box; padding:0 4px; border-radius:10px; background:var(--ssb-surface, #fff); box-shadow:inset 0 1px 3px rgba(8,62,84,0.16); }
#popupInnards > #mod-crosshair-section .ch2-color { flex:none; width:30px !important; height:26px !important; border-radius:7px !important; }
#popupInnards > #mod-crosshair-section .ch2-color::-webkit-color-swatch { border:1px solid rgba(0,0,0,0.12); border-radius:7px; }
#popupInnards > #mod-crosshair-section .ch2-hex { width:68px !important; height:28px !important; padding:0 4px !important; border:0 !important; border-radius:6px !important; background:transparent !important; font-size:14px !important; font-weight:700 !important; }

/* Sliders: one line like the MODS FOV slider (name, range, track, value), with the same track, thumb and value box */
#popupInnards > #mod-crosshair-section .ch2-slider-wrap { display:grid; grid-template-columns:110px 28px minmax(0, 1fr) 28px auto; column-gap:8px; align-items:center; }
#popupInnards > #mod-crosshair-section .ch2-slider-lrow { display:contents !important; }
#popupInnards > #mod-crosshair-section .ch2-slider-wrap .ch2-label { grid-area:1 / 1; min-width:0; }
#popupInnards > #mod-crosshair-section .ch2-slider-wrap::before, #popupInnards > #mod-crosshair-section .ch2-slider-wrap::after { font-size:11px; font-weight:700; line-height:1; color:var(--ssb-muted, #216a80); opacity:0.75; white-space:nowrap; }
#popupInnards > #mod-crosshair-section .ch2-slider-wrap::before { content:attr(data-min); grid-area:1 / 2; text-align:right; }
#popupInnards > #mod-crosshair-section .ch2-slider-wrap::after { content:attr(data-max); grid-area:1 / 4; text-align:left; }
#popupInnards > #mod-crosshair-section .ch2-slider { grid-area:1 / 3; width:100% !important; height:10px !important; margin:0; border:1px solid rgba(12,87,111,0.15) !important; border-radius:5px !important; background:var(--ssb-surface, #fff) !important; }
#popupInnards > #mod-crosshair-section .ch2-slider::-webkit-slider-thumb { width:21px !important; height:21px !important; margin-top:-7px !important; box-sizing:border-box !important; border:4.5px solid #fff !important; border-radius:50% !important; background:var(--ssb-yolk) !important; box-shadow:0 1px 4px rgba(0,0,0,0.35) !important; }
#popupInnards > #mod-crosshair-section .ch2-slider::-moz-range-thumb { width:21px !important; height:21px !important; box-sizing:border-box !important; border:4.5px solid #fff !important; border-radius:50% !important; background:var(--ssb-yolk) !important; box-shadow:0 1px 4px rgba(0,0,0,0.35) !important; }
#popupInnards > #mod-crosshair-section .ch2-slider-wrap .ch2-num { grid-area:1 / 5; }
#popupInnards > #mod-crosshair-section .ch2-num { width:64px !important; height:36px !important; box-sizing:border-box; padding:0 6px !important; border:0 !important; border-radius:10px !important; background:var(--ssb-surface, #fff) !important; box-shadow:inset 0 1px 3px rgba(8,62,84,0.16); font-size:15px !important; font-weight:700 !important; }

/* Dot / Plus / Still: a segmented control, with a hairline above and below like the rows */
#popupInnards > #mod-crosshair-section .ch2-shape-row { gap:4px !important; margin:10px 0 !important; padding:4px; border-radius:13px; background:rgba(12,87,111,0.1); box-shadow:inset 0 1px 3px rgba(8,62,84,0.14); }
#popupInnards > #mod-crosshair-section .ch2-shape-btn {
flex:1 1 0 !important; gap:7px; height:36px !important; padding:0 10px !important; border:1px solid transparent !important; border-radius:10px !important;
background:transparent !important; box-shadow:none !important; color:var(--ssb-ink) !important; transform:none !important;
font-size:14px !important; font-weight:800 !important; letter-spacing:0.2px !important; text-transform:none !important; text-shadow:none !important;
}
#popupInnards > #mod-crosshair-section .ch2-shape-btn::before { content:""; flex:none; width:16px; height:16px; background:currentColor; -webkit-mask:var(--pm-ico) center / contain no-repeat; mask:var(--pm-ico) center / contain no-repeat; }
#popupInnards > #mod-crosshair-section .ch2-shape-btn:nth-child(1) { --pm-ico:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='5.5' fill='black' stroke='none'/%3E%3C/svg%3E"); }
#popupInnards > #mod-crosshair-section .ch2-shape-btn:nth-child(2) { --pm-ico:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 4v16M4 12h16'/%3E%3C/svg%3E"); }
#popupInnards > #mod-crosshair-section .ch2-shape-btn:nth-child(3) { --pm-ico:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 3v6M12 15v6M3 12h6M15 12h6'/%3E%3C/svg%3E"); }
#popupInnards > #mod-crosshair-section .ch2-shape-btn:hover:not(.active) { background:var(--pm-glass-hi) !important; box-shadow:none !important; }
#popupInnards > #mod-crosshair-section .ch2-shape-btn.active {
border-color:var(--pm-orange-edge) !important; background:var(--pm-orange) !important; color:#fff !important; text-shadow:0 1px 0 rgba(0,0,0,0.22) !important;
box-shadow:inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -2px 0 rgba(0,0,0,0.12), 0 4px 10px rgba(247,147,30,0.3) !important;
}

/* Enable: a MODS card (name, description underneath, switch) with the MODS orange edge while it's on.
The label fills the card, so the whole card is the click target. */
#popupInnards > #mod-crosshair-section .ch2-right-col .ch2-card-enable { transition:background 0.15s, border-color 0.15s, box-shadow 0.15s; }
#popupInnards > #mod-crosshair-section .ch2-right-col .ch2-card-enable:hover { background:var(--pm-glass-hi) !important; box-shadow:inset 0 1px 0 rgba(255,255,255,0.6), 0 8px 18px rgba(8,62,84,0.12) !important; }
#popupInnards > #mod-crosshair-section .ch2-right-col .ch2-card-enable:has(input:checked) { border-color:rgba(255,152,31,0.6) !important; background:var(--pm-glass-hi) !important; }
#popupInnards > #mod-crosshair-section .ch2-card-enable .ch2-check-label {
display:grid !important; grid-template-columns:minmax(0, 1fr) auto; grid-template-areas:"name box" "desc box";
align-items:center; column-gap:14px !important; row-gap:3px !important; min-height:64px; padding:12px 14px !important; border:0 !important; cursor:pointer;
}
#popupInnards > #mod-crosshair-section .ch2-card-enable .ch2-check-text { grid-area:name; align-self:end; font-size:16.5px !important; }
#popupInnards > #mod-crosshair-section .ch2-card-enable .ch2-check-label::after { content:"Replace the game's crosshair with your own design."; grid-area:desc; align-self:start; font-size:12.5px; font-weight:600; line-height:1.35; color:var(--pm-sub); }
#popupInnards > #mod-crosshair-section .ch2-card-enable .ch2-check-box { grid-area:box; }

/* Customizer off: a dashed glass box with an orange button (the one thing to do here) */
#popupInnards > #mod-crosshair-section .ch2-disabled-msg { gap:12px; margin:0 !important; padding:24px 18px !important; border:2px dashed rgba(14,118,151,0.35) !important; border-radius:14px !important; background:var(--pm-glass) !important; color:var(--pm-sub) !important; font-weight:800; }
#popupInnards > #mod-crosshair-section .ch2-disabled-msg > span { max-width:30em; font-size:14.5px; line-height:1.4; }
#popupInnards > #mod-crosshair-section .ch2-disabled-msg .ch2-profile-btn {
flex:none !important; width:auto !important; padding:0 20px !important; border:2px solid var(--pm-orange-edge) !important; border-radius:12px !important; background:var(--pm-orange) !important;
box-shadow:inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -3px 0 rgba(0,0,0,0.14), 0 6px 14px rgba(247,147,30,0.3) !important; text-transform:none !important; letter-spacing:0.2px !important;
}

/* Reset Crosshair: a quiet glass row with red text, set apart from the Center Dot list (it asks before resetting) */
#popupInnards > #mod-crosshair-section #ch2-reset-crosshair {
width:100% !important; height:44px !important; margin:10px 0 0 !important; padding:0 16px !important; gap:8px; border:1px solid var(--pm-edge) !important; border-radius:14px !important;
background:var(--pm-glass) !important; box-shadow:inset 0 1px 0 rgba(255,255,255,0.5), 0 2px 6px rgba(8,62,84,0.06) !important; color:#b42318 !important; transform:none !important;
font-size:14.5px !important; font-weight:800 !important; text-transform:none !important; letter-spacing:0.2px !important; text-shadow:none !important;
}
#popupInnards > #mod-crosshair-section #ch2-reset-crosshair::before { content:""; flex:none; width:16px; height:16px; background:currentColor; -webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 12a9 9 0 1 0 3-6.7L3 8'/%3E%3Cpath d='M3 3v5h5'/%3E%3C/svg%3E") center / contain no-repeat; mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 12a9 9 0 1 0 3-6.7L3 8'/%3E%3Cpath d='M3 3v5h5'/%3E%3C/svg%3E") center / contain no-repeat; }
#popupInnards > #mod-crosshair-section #ch2-reset-crosshair:hover { border-color:rgba(216,39,39,0.35) !important; background:var(--pm-glass-hi) !important; }
#popupInnards > #mod-crosshair-section #ch2-reset-crosshair:active { transform:translateY(1px) !important; }

/* Gallery: a page like the others: heading and hint with the Back button beside them, then the cards */
#popupInnards > #mod-crosshair-section .ch2-gallery-header { gap:12px; margin:0 !important; padding:0 0 12px !important; border-bottom:1px solid rgba(12,87,111,0.14) !important; }
#popupInnards > #mod-crosshair-section .ch2-gallery-header .ch2-card-title { flex:1 1 auto; min-width:0; margin:0 !important; padding:0 !important; border:0 !important; }
#popupInnards > #mod-crosshair-section .ch2-gallery-back-btn {
flex:none; height:30px; padding:0 12px !important; border:0 !important; border-radius:9px !important; background:var(--ssb-yolk) !important;
box-shadow:inset 0 1px 0 rgba(255,255,255,0.35), 0 2px 0 var(--ssb-yolk-shadow), 0 4px 8px rgba(211,84,0,0.25) !important; color:#fff !important; font-size:13px !important; font-weight:900 !important; text-shadow:0 1px 2px rgba(0,0,0,0.3) !important; white-space:nowrap; transition:background-color 0.12s, box-shadow 0.12s;
}
#popupInnards > #mod-crosshair-section .ch2-gallery-back-btn:hover { background:var(--ssb-yolk-hi) !important; }
#popupInnards > #mod-crosshair-section .ch2-gallery-back-btn:active { transform:translateY(1px) !important; box-shadow:inset 0 1px 0 rgba(255,255,255,0.35), 0 1px 0 var(--ssb-yolk-shadow) !important; }
#popupInnards > #mod-crosshair-section .ch2-gallery-grid { grid-template-columns:repeat(auto-fill, minmax(136px, 1fr)) !important; gap:14px !important; padding:14px 0 2px !important; }
#popupInnards > #mod-crosshair-section .ch2-gallery-card {
gap:9px !important; padding:10px !important; border:1px solid var(--pm-edge) !important; border-radius:14px !important;
background:var(--pm-glass) !important; box-shadow:inset 0 1px 0 rgba(255,255,255,0.5), 0 2px 6px rgba(8,62,84,0.08) !important;
}
#popupInnards > #mod-crosshair-section .ch2-gallery-card:hover { background:var(--pm-glass-hi) !important; box-shadow:inset 0 1px 0 rgba(255,255,255,0.6), 0 8px 18px rgba(8,62,84,0.14) !important; transform:translateY(-2px) !important; }
#popupInnards > #mod-crosshair-section .ch2-gallery-card:active { transform:none !important; }
#popupInnards > #mod-crosshair-section .ch2-gallery-card.selected { border-color:rgba(255,152,31,0.9) !important; background:var(--pm-glass-hi) !important; box-shadow:0 0 0 2px #ff981f, 0 8px 18px rgba(247,147,30,0.22) !important; }
#popupInnards > #mod-crosshair-section .ch2-gallery-card.selected .ch2-gallery-title { color:#c46a00 !important; }
#popupInnards > #mod-crosshair-section .ch2-gallery-mini-preview { height:104px !important; border-radius:10px !important; box-shadow:inset 0 0 0 1px rgba(12,87,111,0.12); }
#popupInnards > #mod-crosshair-section .ch2-gallery-title { font-size:13px !important; text-shadow:none !important; }
#popupInnards > #mod-crosshair-section .ch2-gallery-badge { top:-8px !important; right:-8px !important; background:var(--pm-orange) !important; box-shadow:0 0 0 2px #fff, 0 3px 8px rgba(247,147,30,0.4) !important; }
#popupInnards > #mod-crosshair-section .ch2-gallery-badge svg { stroke:#fff; }
#popupInnards > #mod-crosshair-section .ch2-gallery-actions { top:14px !important; right:14px !important; }
#popupInnards > #mod-crosshair-section .ch2-gallery-abtn { width:26px !important; height:26px !important; border:1px solid var(--pm-edge) !important; border-radius:8px !important; background:var(--ssb-surface-soft, rgba(255,255,255,0.88)) !important; box-shadow:0 2px 6px rgba(8,62,84,0.18) !important; color:var(--ssb-blue) !important; }
#popupInnards > #mod-crosshair-section .ch2-gallery-abtn:hover { background:var(--ssb-surface, #fff) !important; }
#popupInnards > #mod-crosshair-section .ch2-gallery-abtn.danger { color:var(--ssb-red) !important; }
#popupInnards > #mod-crosshair-section .ch2-gallery-new-card { min-height:150px !important; border:2px dashed rgba(14,118,151,0.38) !important; border-radius:14px !important; background:var(--pm-glass) !important; }
#popupInnards > #mod-crosshair-section .ch2-gallery-new-card:hover { border-color:var(--ssb-orange) !important; background:var(--pm-glass) !important; }
#popupInnards > #mod-crosshair-section .ch2-gallery-new-plus { background:var(--pm-orange) !important; box-shadow:inset 0 1px 0 rgba(255,255,255,0.45), 0 4px 10px rgba(247,147,30,0.35) !important; }
#popupInnards > #mod-crosshair-section .ch2-gallery-new-label { font-size:12px !important; letter-spacing:0.2px !important; text-transform:none !important; }
/* drag-to-reorder markers (after the card rules above, which would hide them) */
#popupInnards > #mod-crosshair-section .ch2-gallery-card.ch2-dragging { opacity:0.45 !important; }
#popupInnards > #mod-crosshair-section .ch2-gallery-card.ch2-drop-before { box-shadow:-5px 0 0 var(--ssb-orange), 0 2px 6px rgba(8,62,84,0.08) !important; }
#popupInnards > #mod-crosshair-section .ch2-gallery-card.ch2-drop-after { box-shadow:5px 0 0 var(--ssb-orange), 0 2px 6px rgba(8,62,84,0.08) !important; }

/* Narrow window: the panel and the settings stack and scroll together */
@container (max-width:700px) {
#popupInnards > #mod-crosshair-section .ch2-top { flex-direction:column !important; gap:12px !important; overflow-y:auto !important; margin-left:-6px; padding-left:6px; padding-right:8px; scrollbar-gutter:stable; }
#popupInnards > #mod-crosshair-section .ch2-preview-col, #popupInnards > #mod-crosshair-section .ch2-right-col { flex:none !important; width:100%; overflow:visible !important; margin-bottom:0; scrollbar-gutter:auto; }
/* the scrolling column above holds the room for focus rings now; the panel keeps its padding on both sides */
#popupInnards > #mod-crosshair-section .ch2-right-col { margin-left:0; padding-left:0 !important; padding-right:0 !important; }
#popupInnards > #mod-crosshair-section .ch2-preview-wrap { flex:none; height:160px !important; }
}
#mod-settings-footer { flex-wrap:wrap; gap:10px 14px; }
#mod-settings-footer .mod-footer-mid { display:inline-flex; align-items:center; flex-wrap:wrap; justify-content:center; gap:8px; }
/* Update status beside "Check for updates": a quiet pill when current, the orange game button when there's an update. */
#ssb-update-status:empty { display:none; }
#ssb-update-status { display:inline-flex; align-items:center; gap:6px; height:30px; padding:0 12px; box-sizing:border-box; border-radius:999px; font-size:13px; font-weight:800; line-height:1; white-space:nowrap; }
#ssb-update-status::before { content:""; flex:none; width:8px; height:8px; border-radius:50%; background:currentColor; }
#ssb-update-status.is-latest { background:rgba(40,150,80,0.15); color:#17703b; }
#ssb-update-status.is-checking, #ssb-update-status.is-error, #ssb-update-status.is-reload { background:rgba(12,87,111,0.1); color:var(--ssb-ink); }
#ssb-update-status.is-checking::before { animation:ssb-upd-pulse 0.9s ease-in-out infinite alternate; }
@keyframes ssb-upd-pulse { from { opacity:0.25; } to { opacity:1; } }
#ssb-update-status.is-available { padding:0; background:none; }
#ssb-update-status.is-available::before { display:none; }
#ssb-update-status .ssb-upd-go { display:inline-flex; align-items:center; gap:6px; height:30px; padding:0 12px; box-sizing:border-box; border:2px solid #924e0c; border-radius:8px; background:#f79520; color:#fff; font-size:13px; font-weight:900; text-decoration:none; text-shadow:rgba(0,0,0,0.25) 1px 1px 0; box-shadow:inset 0 -3px 0 rgba(0,0,0,0.16); transition:filter 0.12s; }
#ssb-update-status .ssb-upd-go:hover { filter:brightness(1.07); }
#ssb-update-status .ssb-upd-go::before { content:"↑"; font-size:14px; }
#mod-settings-footer .mod-footer-btn { height:30px; margin:0; padding:0 12px; border:2px solid var(--ssb-blue); border-radius:8px; background:rgba(255,255,255,0.35); color:var(--ssb-ink); font-family:"Nunito",system-ui,sans-serif; font-size:13px; font-weight:800; cursor:pointer; transition:background 0.12s; }
#mod-settings-footer .mod-footer-btn:hover { background:rgba(255,255,255,0.65); }
#mod-settings-footer a.mod-footer-btn { display:inline-flex; align-items:center; box-sizing:border-box; text-decoration:none; white-space:nowrap; }
#mod-settings-footer a.mod-footer-discord { width:30px; padding:0; justify-content:center; }
#mod-settings-footer .mod-footer-discord svg { width:18px; height:18px; font-size:inherit; display:block; transition:color 0.12s; }
#mod-settings-footer .mod-footer-discord:hover { color:#5865F2; }
#mod-settings-footer a.mod-footer-youtube { width:30px; padding:0; justify-content:center; }
#mod-settings-footer .mod-footer-youtube svg { width:19px; height:19px; font-size:inherit; display:block; transition:color 0.12s; }
#mod-settings-footer .mod-footer-youtube:hover { color:#FF0000; }
#mod-settings-footer a.mod-footer-github { width:30px; padding:0; justify-content:center; }
#mod-settings-footer .mod-footer-github svg { width:18px; height:18px; font-size:inherit; display:block; transition:color 0.12s; }
#mod-settings-footer .mod-footer-github:hover { color:#ffffff; }
#mod-settings-footer .mod-footer-update { width:30px; padding:0; display:inline-flex; align-items:center; justify-content:center; box-sizing:border-box; }
#mod-settings-footer .mod-footer-update svg { width:17px; height:17px; font-size:inherit; display:block; transition:transform 0.35s ease; }
#mod-settings-footer .mod-footer-update:hover:not(:disabled) svg { transform:rotate(180deg); }
#mod-settings-footer .mod-footer-update:disabled { cursor:default; }
#mod-settings-footer .mod-footer-update:disabled svg { animation:ssb-upd-spin 0.8s linear infinite; }
@keyframes ssb-upd-spin { to { transform:rotate(360deg); } }
#mod-crosshair-section .ch2-disabled-msg { display:flex; flex-direction:column; align-items:center; gap:var(--ssb-gap); margin-top:15px; padding:22px 18px; border:2px dashed rgba(33,106,128,0.45); border-radius:10px; background:rgba(33,106,128,0.06); color:var(--ssb-muted); font-size:14px; font-weight:700; text-align:center; letter-spacing:0.2px; }
`;
(document.head || document.documentElement).appendChild(n);
}
if (!document.getElementById("ssch-crosshair-compact")) {
let cs = document.createElement("style");
cs.id = "ssch-crosshair-compact";
cs.textContent =
`#mod-crosshair-section .ch2-preview-col{flex:1!important}#mod-crosshair-section .ch2-preview-wrap{margin-bottom:12px!important;border-radius:12px!important}#mod-crosshair-section .ch2-label{font-size:14px!important}#mod-crosshair-section .ch2-check-text{font-size:18px!important}#mod-crosshair-section .ch2-check-label{gap:14px!important;margin-bottom:8px!important}#mod-crosshair-section .ch2-check-box{width:30px!important;height:30px!important;border-radius:7px!important}#mod-crosshair-section .ch2-color{width:48px!important;height:28px!important;border-radius:7px!important}#mod-crosshair-section .ch2-hex{width:76px!important;padding:4px 8px!important;font-size:14px!important;border-radius:8px!important}#mod-crosshair-section .ch2-num{width:56px!important;padding:4px 8px!important;font-size:14px!important;border-radius:8px!important}#mod-crosshair-section .ch2-control-row{gap:13px!important;margin-bottom:9px!important}#mod-crosshair-section .ch2-slider{height:5px!important;border-radius:4px!important}#mod-crosshair-section .ch2-slider::-webkit-slider-thumb{-webkit-appearance:none!important;appearance:none!important;width:21px!important;height:21px!important;border:4.5px solid #ffffff!important;margin-top:-8px!important;box-sizing:border-box!important}#mod-crosshair-section .ch2-slider::-moz-range-thumb{width:21px!important;height:21px!important;border-width:4.5px!important;box-sizing:border-box!important}#mod-crosshair-section .ch2-slider-wrap{margin-bottom:14px!important}#mod-crosshair-section .ch2-slider-lrow{margin-bottom:6px!important}#mod-crosshair-section .ch2-shape-row{gap:5px!important;margin-bottom:10px!important}#mod-crosshair-section .ch2-shape-btn{font-size:15px!important;padding:0 8px!important;height:36px!important;border-radius:10px!important;letter-spacing:0.4px!important;box-shadow:0 3px 0 var(--ssb-card-shadow-hi)!important}#mod-crosshair-section .ch2-shape-btn:hover{box-shadow:0 3px 0 var(--ssb-card-shadow-hi)!important}#mod-crosshair-section .ch2-shape-btn:active{box-shadow:0 1px 0 var(--ssb-card-shadow-hi)!important}#mod-crosshair-section .ch2-shape-btn.active{box-shadow:0 3px 0 var(--ssb-ink)!important}#mod-crosshair-section .ch2-reset-btn{padding:0 18px!important;font-size:15px!important;height:36px!important;border-radius:10px!important;margin-top:10px!important;letter-spacing:0.4px!important;box-shadow:0 3px 0 var(--ssb-red-shadow)!important}#mod-crosshair-section .ch2-reset-btn:hover{box-shadow:0 3px 0 var(--ssb-red-shadow-hi)!important}#mod-crosshair-section .ch2-reset-btn:active{box-shadow:0 1px 0 var(--ssb-red-shadow-hi)!important}#mod-crosshair-section .ch2-profile-btn{font-size: 14px !important;height:34px!important;padding:0 10px!important;border-radius:9px!important;letter-spacing:0.3px!important;white-space:nowrap!important;box-shadow:0 3px 0 #123d4b!important}#mod-crosshair-section .ch2-profile-btn:hover{box-shadow:0 3px 0 var(--ssb-blue-shadow)!important}#mod-crosshair-section .ch2-profile-btn:active{box-shadow:0 1px 0 var(--ssb-blue-shadow)!important}#mod-crosshair-section .ch2-profile-btn.danger{box-shadow:0 3px 0 var(--ssb-red-shadow)!important}`;
(document.head || document.documentElement).appendChild(cs)
}

      let el = document.createElement("div");
      el.id = "mod-settings-footer";
      el.dataset.sschOwn = "1";
      el.style.cssText = "margin-top: 30px; padding-top: 15px; border-top: 2px solid rgba(33,106,128,0.15); display: flex; justify-content: space-between; align-items: center; font-size: 13px; font-weight: 700; color: #216a80; font-family: 'Nunito', system-ui, sans-serif;";
      let ed = document.createElement("span");
      ed.className = "mod-footer-version";
      ed.textContent = "Crosshair Mod v" + VERSION;
      let fm = document.createElement("span");
      fm.className = "mod-footer-mid";
      let dc = document.createElement("a");
      dc.className = "mod-footer-btn mod-footer-discord";
      dc.href = SSB_DISCORD;
      dc.target = "_blank";
      dc.rel = "noopener";
      dc.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>';
      dc.setAttribute("aria-label", "Join Discord");
      dc.setAttribute("data-tooltip", "Join the Discord server: help, news and all the links.");
      dc.addEventListener("click", () => ef("ui_click"));
      fm.appendChild(dc);
      let gh = document.createElement("a");
      gh.className = "mod-footer-btn mod-footer-github";
      gh.href = "https://github.com/Virojet/Shell-Shockers-Crosshair-Mod";
      gh.target = "_blank";
      gh.rel = "noopener";
      gh.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>';
      gh.setAttribute("aria-label", "Crosshair Mod on GitHub");
      gh.setAttribute("data-tooltip", "View the Crosshair Mod source code and releases on GitHub.");
      gh.addEventListener("click", () => ef("ui_click"));
      fm.appendChild(gh);
      let ec = document.createElement("a");
      ec.href = SSB_YOUTUBE;
      ec.target = "_blank";
      ec.textContent = "Created by Virojet";
      ec.style.cssText = "color: #ff9800; text-decoration: none; transition: color 0.15s; font-family: 'Nunito', system-ui, sans-serif;";
      ec.addEventListener("mouseover", () => ec.style.color = "#e68a00");
      ec.addEventListener("mouseout", () => ec.style.color = "#ff9800");
      el.appendChild(ed);
      el.appendChild(fm);
      el.appendChild(ec);

      let ep = document.createElement("div");
      ep.id = "mod-crosshair-section";
      ep.dataset.sschOwn = "1";
      ep.style.cssText = "display:none;overflow-y:auto;box-sizing:border-box;padding:0 14px 30px;";
      let em = t.parentElement;
      em.appendChild(ep);
      em.appendChild(el);

      (function e() {
let t = document.getElementById("mod-crosshair-section");
if (!t) return;
let o = (e, ...t) => {
let o = document.createElement("div");
if (o.className = "ch2-control-row", e) {
let n = document.createElement("span");
n.className = "ch2-label";
n.textContent = e;
o.appendChild(n);
}
let i = document.createElement("div");
i.className = "ch2-control-right";
t.forEach(e => i.appendChild(e));
o.appendChild(i);
return o;
},
stopKeys = el => {
["keydown", "keyup"].forEach(evName => {
el.addEventListener(evName, ev => {
if (ev.key !== "Escape") ev.stopPropagation();
});
});
},
n = (e, t, n) => {
let i = document.createElement("input");
i.type = "color";
i.value = n[t];
i.className = "ch2-color";
let a = document.createElement("input");
a.type = "text";
a.value = n[t];
a.className = "ch2-hex";
stopKeys(a);
let r = () => {
n[t] = i.value;
a.value = i.value;
schedUpd(t, n[t]);
};
i.addEventListener("input", r);
i.addEventListener("change", () => ef(
"ui_onchange"));
let commitHex = () => {
let v = a.value.trim();
if (/^#[0-9a-f]{6}$/i.test(v)) {
let changed = v.toLowerCase() !== String(n[t]).toLowerCase();
a.value = v;
i.value = v;
n[t] = v;
if (changed) {
F(t, n[t]);
G();
Y();
ef("ui_onchange");
}
} else {
a.value = n[t];
}
};
a.addEventListener("input", () => {
let v = a.value.trim();
if (/^#[0-9a-f]{6}$/i.test(v)) {
i.value = v;
n[t] = v;
F(t, n[t]);
G();
Y();
ef("ui_onchange");
}
});
a.addEventListener("change", commitHex);
a.addEventListener("blur", commitHex);
a.addEventListener("keydown", ev => {
if (ev.key === "Enter") {
commitHex();
a.blur();
}
});
return o(e, i, a);
},
i = (e, t, o, n, i, a) => {
let r = document.createElement("input");
r.type = "range";
r.min = n;
r.max = i;
r.step = a;
r.value = o[t];
r.className = "ch2-slider";
let s = document.createElement("input");
s.type = "number";
s.min = n;
s.max = i;
s.step = a;
s.value = o[t];
s.className = "ch2-num";
stopKeys(s);
r.addEventListener("input", () => {
o[t] = parseFloat(r.value);
s.value = o[t];
schedUpd(t, o[t]);
});
r.addEventListener("change", () => ef("ui_onchange"));
let l = () => {
let e = parseFloat(s.value);
if (!isNaN(e)) {
e = Math.max(parseFloat(n), Math.min(parseFloat(i), e));
let changed = e !== o[t];
s.value = e;
r.value = e;
o[t] = e;
if (changed) {
F(t, o[t]);
G();
Y();
ef(
"ui_onchange");
}
} else {
s.value = o[t];
}
};
s.addEventListener("change", l);
s.addEventListener("blur", l);
s.addEventListener("keydown", e => {
if (e.key === "Enter") {
l();
s.blur();
}
});
let d = document.createElement("div");
d.className = "ch2-slider-wrap";
d.dataset.min = n;
d.dataset.max = i;
let c = document.createElement("div");
c.className = "ch2-slider-lrow";
let p = document.createElement("span");
p.className = "ch2-label";
p.textContent = e;
c.appendChild(p);
c.appendChild(s);
d.appendChild(c);
d.appendChild(r);
return d;
},
a = (e, t, o, n) => {
let i = document.createElement("label");
i.className = "ch2-check-label";
let a = document.createElement("input");
a.type = "checkbox";
a.checked = o[t];
let r = document.createElement("span");
r.className = "ch2-check-box";
let s = document.createElement("span");
s.className = "ch2-check-text";
s.textContent = e;
i.appendChild(a);
i.appendChild(r);
i.appendChild(s);
a.addEventListener("change", () => {
o[t] = a.checked;
F(t, o[t]);
G();
Y();
ef("ui_onchange");
if (n) n();
});
return i;
};
t.innerHTML = "";
let l = document.createElement("div");
l.className = "ch2-top";
let d = document.createElement("div");
d.className = "ch2-preview-col";
let previewCard = document.createElement("div");
previewCard.className = "ch2-group-card ch2-card-preview";
let previewTitle = document.createElement("div");
previewTitle.className = "ch2-card-title";
previewTitle.textContent = "Preview";
previewCard.appendChild(previewTitle);
let previewWrap = document.createElement("div");
previewWrap.className = "ch2-preview-wrap";
previewWrap.id = "ch2-preview-wrap";
previewCard.appendChild(previewWrap);
let c = document.createElement("input");
c.type = "color";
c.value = localStorage.getItem("ch2-previewBg") || "#ffffff";
c.className = "ch2-color";
let p = document.createElement("input");
p.type = "text";
p.value = localStorage.getItem("ch2-previewBg") || "#ffffff";
p.className = "ch2-hex";
stopKeys(p);
let m = () => {
localStorage.setItem("ch2-previewBg", c.value);
p.value = c.value;
Y();
};
let commitBgHex = () => {
let v = p.value.trim();
if (/^#[0-9a-f]{6}$/i.test(v)) {
p.value = v;
c.value = v;
localStorage.setItem("ch2-previewBg", v);
Y();
} else {
p.value = c.value;
}
};
c.addEventListener("input", m);
p.addEventListener("input", () => {
let v = p.value.trim();
if (/^#[0-9a-f]{6}$/i.test(v)) {
c.value = v;
localStorage.setItem(
"ch2-previewBg", v);
Y();
}
});
p.addEventListener("change", commitBgHex);
p.addEventListener("blur", commitBgHex);
p.addEventListener("keydown", ev => {
if (ev.key === "Enter") {
commitBgHex();
p.blur();
}
});
let h = o("Background", c, p);
h.style.marginTop = "6px";
previewCard.appendChild(h);
d.appendChild(previewCard);
let bgSw = document.createElement("div");
bgSw.className = "ch2-bg-swatches";
[
["#87ceeb", "Sky"],
["#808080", "Grey"],
["#1b1b1b", "Dark"],
["#ffffff", "White"]
].forEach(([hex, nm]) => {
let b = document.createElement("button");
b.type = "button";
b.className = "ch2-bg-swatch";
b.dataset.hex = hex;
b.style.background = hex;
b.setAttribute("data-tooltip", nm +
" background");
b.setAttribute("aria-label", nm + " background");
b.addEventListener("click", () => {
c.value = hex;
p.value = hex;
localStorage.setItem(
"ch2-previewBg", hex);
Y();
ef("ui_click");
});
bgSw.appendChild(b);
});
h.lastChild.prepend(bgSw);
let profilesCard = document.createElement("div");
profilesCard.className = "ch2-group-card ch2-card-profiles";
let profilesTitle = document.createElement("div");
profilesTitle.className = "ch2-card-title";
profilesTitle.textContent = "Profiles";
profilesCard.appendChild(profilesTitle);
let y = document.createElement("select");
y.className = "ch2-profile-select";
let x = document.createElement("button");
x.className = "ch2-gallery-btn";
x.id = "ch2-open-gallery-btn";
x.addEventListener("click", () => {
if (typeof ef === "function") ef("ui_click");
if (sschToggleGallery) sschToggleGallery(true);
});
let mini = document.createElement("div");
mini.className = "ch2-mini-row";
mini.setAttribute("role", "group");
mini.setAttribute("aria-label", "Quick profile picker");
function renderMini() {
let all = N(),
names = PO(all),
cur = z();
mini.hidden = !names.length;
mini.innerHTML = "";
let w = mini.clientWidth;
if (!w || !names.length) return;
let TILE = 44,
GAP = 6,
cap = Math.max(1, Math.floor((w + GAP) / (TILE + GAP)));
let shown = names.length > cap ? names.slice(0, cap - 1) : names;
shown.forEach(nm => {
let b = document.createElement("button");
b.type = "button";
b.className = "ch2-mini-tile" + (nm === cur ?
" selected" : "");
b.setAttribute("data-tooltip", nm);
b.setAttribute("aria-label",
"Use profile " + nm + (nm === cur ? " (current)" : ""));
b.innerHTML = xhMini(all[nm], 30);
b.addEventListener("click", () => {
if (nm !== z()) {
y.value = nm;
y.dispatchEvent(new Event(
"change"));
}
});
mini.appendChild(b);
});
if (names.length > shown.length) {
let more = document.createElement("button"),
left = names.length - shown.length;
more.type = "button";
more.className = "ch2-mini-more";
more.textContent = "+" +
left;
more.setAttribute("data-tooltip", "Open the gallery to see all " + names.length + " profiles");
more.setAttribute("aria-label", left +
" more profiles. Open the gallery");
more.addEventListener("click", () => {
if (typeof ef == "function") ef("ui_click");
if (sschToggleGallery) sschToggleGallery(true);
});
mini.appendChild(more);
}
}
if (localStorage.getItem("ch2-starterSeeded") !== "2") {
try {
let all = N(),
mine = PO(all),
starters = [
["Default", "X-"],
["Techno", "X-AwpDssSc1ekbSb1ejySwpSggoSe0Ss19"],
["Green Dot", "X-Dc1eei"],
["No Hair", "X-Hc1"],
["No Center Dot", "X-Hd1"]
],
names = starters.map(x => x[0]);
starters.forEach(([nm, code]) => {
if (!all[nm]) all[nm] = unpackCrosshair(code);
});
Object.keys(all).forEach(k => {
if (all[k] && typeof all[k] == "object") all[k].enabled = true;
});
M(all);
PS(names.concat(mine.filter(n => !names.includes(n))));
if (!z()) {
let def = _withDot(all.Default);
if (Object.keys(B).every(k => k === "enabled" || A[k] === def[k])) O(
"Default");
}
} catch (err) {
sschErr("crosshair.seed", err)
}
localStorage.setItem("ch2-starterSeeded", "2");
}
function E() {
y.innerHTML = "";
let e = N(),
t = PO(e),
o = document.createElement("option");
o.value = "";
o.textContent = t.length ? "--  select a profile -- " :
"--  no profiles saved -- ";
y.appendChild(o);
t.forEach(e => {
let t = document.createElement("option");
t.value = e;
t.textContent = e;
y.appendChild(t);
});
y.value = z() || "";
if (x) {
x.textContent = "Gallery";
x.setAttribute("data-count", t.length);
}
renderMini();
if (sschUpdateGallery) {
if (sschGalleryActive) sschUpdateGallery(e, t, y.value);
else sschGalleryDirty = true;
}
}
E();
y.addEventListener("change", () => {
let o = y.value;
if (o && function e(t) {
let o = N();
if (!o[t]) return false;
let n = Object.assign(_withDot(o[t]), {
enabled: true
}),
i = Object.assign({}, A);
Object.assign(A, n);
Object.keys(A).forEach(e => {
if (i[e] !== A[e]) F(e, A[e]);
});
O(t);
return true;
}(o)) {
G();
Y();
t.innerHTML = "";
e();
ef("ui_click");
}
});
profilesCard.appendChild(x);
profilesCard.appendChild(mini);
let iconBar = document.createElement("div");
iconBar.className = "ch2-icon-bar";
let selectWrap = document.createElement("div");
selectWrap.className = "ch2-icon-select-wrap";
selectWrap.appendChild(y);
iconBar.appendChild(selectWrap);
let ibDiv2 = document.createElement("div");
ibDiv2.className = "ch2-icon-divider";
iconBar.appendChild(ibDiv2);
let ibIcons = {
save: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" fill-rule="evenodd"><path d="M6 2h10l5 5v13a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3zm2 2.5v4a1 1 0 0 0 1 1h5a1 1 0 0 0 1-1v-4a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1zm-1 10v5a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1z"/></svg>',
dup: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><rect x="2" y="2" width="14" height="14" rx="3.5" opacity=".45"/><rect x="8" y="8" width="14" height="14" rx="3.5"/></svg>',
exp: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 1l6.2 6.8a.6.6 0 0 1-.44 1H14.5V15a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1V8.8H6.24a.6.6 0 0 1-.44-1L12 1z"/><path d="M3 14.5h3v3.5a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-3.5h3V19a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-4.5z"/></svg>',
imp: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 16l-6.2-6.8a.6.6 0 0 1 .44-1H9.5V2a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6.2h3.26a.6.6 0 0 1 .44 1L12 16z"/><path d="M3 14.5h3v3.5a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-3.5h3V19a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-4.5z"/></svg>',
del: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" fill-rule="evenodd"><path d="M9.3 1.5h5.4a1 1 0 0 1 .9.55L16.4 3.5H20a1.2 1.2 0 0 1 0 2.4H4a1.2 1.2 0 0 1 0-2.4h3.6l.8-1.45a1 1 0 0 1 .9-.55z"/><path d="M5 7.5h14l-1.1 12.4a2.5 2.5 0 0 1-2.5 2.3H8.6a2.5 2.5 0 0 1-2.5-2.3L5 7.5zm4.4 3a.95.95 0 0 0-.95 1l.35 6a.95.95 0 0 0 1.9-.1l-.35-6a.95.95 0 0 0-.95-.9zm5.2 0a.95.95 0 0 0-.95.9l-.35 6a.95.95 0 0 0 1.9.1l.35-6a.95.95 0 0 0-.95-1z"/></svg>'
};
function mkIB(ico, tip, cls) {
let b = document.createElement("button");
b.className = "ch2-icon-btn" + (cls ? " " + cls : "");
b.setAttribute("data-tooltip", tip);
b.innerHTML = ibIcons[ico];
return b
}
let UI = sschUI,
nameDlg = (title, value, keep) => UI.prompt({
title: title,
text: "Give this crosshair profile a name.",
value: value || "",
placeholder: "Profile name",
ok: "Save",
maxLength: 40,
validate: v => v.trim() ? "" : "Type a name first."
}).then(v => {
if (v == null) return null;
v = v.trim();
return N()[v] && v !== keep ? UI.confirm({
title: "Replace Profile",
text: "A profile named \"" + v +
"\" already exists. Replace it?",
ok: "Replace",
danger: true
}).then(ok => ok ? v : null) : v
});
let btnSave = mkIB("save", "Save profile");
btnSave.addEventListener("click", async () => {
let t = z() || await nameDlg("Save Profile", "");
if (t) {
D(t);
E();
y.value = t;
ef("ui_click");
UI.toast(
"Saved profile \"" + t + "\".", {
type: "success"
});
}
});
let btnSaveAs = mkIB("dup", "Duplicate / Save As");
btnSaveAs.addEventListener("click", async () => {
let e = await nameDlg("Save As", z() ? z() + " copy" : "");
if (e) {
D(e);
E();
y.value = e;
ef("ui_click");
UI.toast(
"Saved profile \"" + e + "\".", {
type: "success"
});
}
});
let btnCopy = mkIB("exp", "Export code to clipboard");
btnCopy.addEventListener("click", () => {
let e = y.value;
if (!e) {
UI.toast("Select a profile first.", {
type: "error"
});
return
}
let t = N();
if (!t[e]) {
UI.toast("That profile no longer exists.", {
type: "error"
});
return
}
if (typeof ef == "function") ef("ui_click");
UI.copyCode(packCrosshair(t[e]),
"Crosshair code");
});
let btnImport = mkIB("imp", "Import code");
btnImport.addEventListener("click", async () => {
let e = await UI.prompt({
title: "Import Crosshair",
text: "Paste a crosshair code. It starts with X- or SSB-. A crosshair code from Valorant works too (it starts with 0;).",
placeholder: "X-…",
ok: "Next",
validate: v => {
if (!(v = v.trim())) return "Paste a code first.";
if (!v.startsWith("X-") && !v.startsWith("SSB-") &&
!_ssbIsValorantCode(v))
return "That isn't a crosshair code. It should start with X-, SSB- or 0;.";
try {
unpackCrosshair(v)
} catch (i) {
return "That crosshair code is damaged."
}
return ""
}
});
if (e == null) return;
let t;
try {
t = unpackCrosshair(e.trim())
} catch (i) {
UI.toast("Import failed: " + i.message, {
type: "error"
});
return
}
let o = await nameDlg("Name Profile", (_ssbIsValorantCode(e) ?
"Valorant_" : "Imported_") + Math.floor(1e3 * Math.random()));
if (!o) return;
let n = N();
n[o] = Object.assign(t, {
enabled: true
});
M(n);
E();
if (typeof ef == "function") ef("ui_click");
UI.toast(
"Imported profile \"" + o + "\"." + (t.__notes && t.__notes.length ? "\n" + t.__notes.join("\n") : ""), {
type: "success",
ms: t.__notes && t.__notes.length ? 7000 : 0
});
});
let btnDel = mkIB("del", "Delete profile", "danger");
btnDel.addEventListener("click", async () => {
let e = y.value;
if (!e) {
UI.toast("Select a profile first.", {
type: "error"
});
return
}
if ((await UI.confirm({
title: "Delete Profile",
text: "Delete the crosshair profile \"" + e + "\"?",
ok: "Delete",
danger: true
}))) {
let o = N();
if (o[e]) {
delete o[e];
M(o);
if (z() === e) O("");
}
E();
if (sschChPaint) sschChPaint();
ef("ui_click");
}
});
[btnSave, btnSaveAs, btnCopy, btnImport, btnDel].forEach(b => iconBar.appendChild(b));
profilesCard.appendChild(iconBar);
d.appendChild(profilesCard);
l.appendChild(d);
let u = document.createElement("div");
u.className = "ch2-right-col";
let f = document.createElement("div");
f.className = "ch2-controls-container";
let g = document.createElement("div");
g.className = "ch2-disabled-msg";
let gt = document.createElement("span");
gt.textContent = "The Crosshair Customizer is off, so these settings are hidden.";
let gb = document.createElement("button");
gb.type = "button";
gb.className = "ch2-profile-btn";
gb.textContent = "Turn it on";
gb.addEventListener("click", () => {
let cb = b.querySelector("input");
cb.checked = true;
cb.dispatchEvent(new Event("change"));
cb.focus();
});
g.appendChild(gt);
g.appendChild(gb);
let enableCard = document.createElement("div");
enableCard.className = "ch2-group-card ch2-card-enable";
let $ = () => {
if (sschGalleryActive) return;
(rb => {
if (A.enabled) {
f.style.display = "";
g.style.display = "none";
if (rb) rb.style.removeProperty("display");
} else {
f.style.display = "none";
g.style.display = "";
if (rb) rb.style.setProperty("display",
"none", "important");
}
})(document.getElementById("ch2-reset-crosshair"))
};
let b = a("Enable Crosshair Customizer", "enabled", A, $);
b.style.marginBottom = "0px";
enableCard.appendChild(b);
let galWrap = document.createElement("div");
galWrap.style.display = "none";
galWrap.className = "ch2-group-card ch2-card-gallery";
let galHeader = document.createElement("div");
galHeader.className = "ch2-gallery-header";
let galTitle = document.createElement("div");
galTitle.className = "ch2-card-title";
galTitle.style.marginBottom = "0";
galTitle.textContent = "Saved Profiles";
let galHint = document.createElement("span");
galHint.className = "ch2-gallery-hint";
galHint.textContent = "Drag to reorder";
galTitle.appendChild(galHint);
let galBack = document.createElement("button");
galBack.className = "ch2-gallery-back-btn";
galBack.innerHTML = "&larr; Back to Settings";
galBack.addEventListener("click", () => {
if (typeof ef === "function") ef("ui_click");
sschToggleGallery(false);
});
galHeader.appendChild(galTitle);
galHeader.appendChild(galBack);
let galGrid = document.createElement("div");
galGrid.className = "ch2-gallery-grid";
function moveProfile(name, target, after) {
let r = PO(),
from = r.indexOf(name);
if (from < 0 || name === target) return;
r.splice(from, 1);
let to = target == null ? r.length : r.indexOf(target) + (after ? 1 : 0);
r.splice(Math.max(0, Math.min(r.length, to)), 0, name);
PS(r);
if (typeof ef == "function") ef("ui_click");
E();
}
let dragName = null,
clearDrop = () => galGrid.querySelectorAll(
".ch2-drop-before,.ch2-drop-after,.ch2-dragging").forEach(c => c.classList.remove("ch2-drop-before", "ch2-drop-after", "ch2-dragging")),
dropSide = (c, ev) => {
let r = c.getBoundingClientRect();
return ev.clientX > r.left + r.width / 2
};
galGrid.addEventListener("dragstart", ev => {
let c = ev.target.closest && ev.target.closest(".ch2-gallery-card");
if (!c) return;
dragName = c.getAttribute("data-name");
c.classList.add("ch2-dragging");
ev.dataTransfer.effectAllowed = "move";
try {
ev.dataTransfer.setData("text/plain", dragName)
} catch (err) {
sschErr("crosshair.drag", err)
}
});
galGrid.addEventListener("dragover", ev => {
if (dragName == null) return;
let c = ev.target.closest && ev.target.closest(".ch2-gallery-card");
if (!c || c.getAttribute("data-name") === dragName) return;
ev.preventDefault();
ev.dataTransfer.dropEffect = "move";
let after = dropSide(c, ev);
if (!c.classList.contains(after ? "ch2-drop-after" : "ch2-drop-before")) {
clearDrop();
galGrid.querySelector(
".ch2-gallery-card[data-name=\"" + CSS.escape(dragName) + "\"]")
?.classList.add("ch2-dragging");
c.classList.add(after ?
"ch2-drop-after" : "ch2-drop-before");
}
});
galGrid.addEventListener("drop", ev => {
if (dragName == null) return;
let c = ev.target.closest && ev.target.closest(".ch2-gallery-card");
ev.preventDefault();
let n = dragName;
dragName = null;
clearDrop();
if (c && c.getAttribute("data-name") !== n) moveProfile(n, c.getAttribute(
"data-name"), dropSide(c, ev));
else {
if (!c && ev.target.closest && ev.target.closest(".ch2-gallery-new-card")) moveProfile(n, null,
true);
}
});
galGrid.addEventListener("dragend", () => {
dragName = null;
clearDrop();
});
galWrap.appendChild(galHeader);
galWrap.appendChild(galGrid);
sschGalleryActive = false;
sschToggleGallery = (show) => {
sschGalleryActive = show;
let resetBtn = document.querySelector("#mod-crosshair-section .ch2-reset-btn");
let rightCol = document.querySelector("#mod-crosshair-section .ch2-right-col");
let leftCol = document.querySelector("#mod-crosshair-section .ch2-preview-col");
if (show) {
if (sschGalleryDirty) {
sschGalleryDirty = false;
let _p = N();
sschUpdateGallery(_p, PO(_p), z() || "")
}
enableCard.style.display = "none";
f.style.display = "none";
g.style.display = "none";
galWrap.style.display = "flex";
galWrap.style.flexDirection = "column";
galWrap.style.flex = "1";
if (rightCol) {
rightCol.style.display = "flex";
rightCol.style.flexDirection = "column";
rightCol.style.setProperty("flex", "1", "important");
rightCol.style.setProperty("max-width", "100%", "important");
}
if (leftCol) leftCol.style.setProperty("display", "none", "important");
if (resetBtn) resetBtn.style.setProperty("display", "none", "important");
} else {
enableCard.style.display = "";
galWrap.style.display = "none";
galWrap.style.flex = "";
if (rightCol) {
rightCol.style.removeProperty("flex");
rightCol.style.removeProperty("max-width");
}
if (leftCol) leftCol.style.removeProperty("display");
if (resetBtn) resetBtn.style.removeProperty("display");
$();
renderMini();
}
};
sschUpdateGallery = (savedProfiles, keys, activeVal) => {
galGrid.innerHTML = "";
keys.forEach(name => {
let card = document.createElement("div");
card.className = "ch2-gallery-card";
if (name === activeVal) card.classList.add("selected");
let o = savedProfiles[name];
let miniWrap = document.createElement("div");
miniWrap.className = "ch2-gallery-mini-preview";
miniWrap.innerHTML = xhMini(o, 92);
let title = document.createElement("div");
title.className = "ch2-gallery-title";
title.textContent = name;
card.appendChild(miniWrap);
card.appendChild(title);
card.setAttribute("data-tooltip", name);
if (name === activeVal) {
let badge = document.createElement("div");
badge.className = "ch2-gallery-badge";
badge.innerHTML =
'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#0C576F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 13 9 18 20 6"/></svg>';
card.appendChild(badge);
}
let actions = document.createElement("div");
actions.className = "ch2-gallery-actions";
let aExp = document.createElement("button");
aExp.className = "ch2-gallery-abtn";
aExp.setAttribute("data-tooltip", "Copy this profile's code");
aExp.setAttribute("aria-label", "Copy the code for " + name);
aExp.innerHTML =
'<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M12 1l6.2 6.8a.6.6 0 0 1-.44 1H14.5V15a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1V8.8H6.24a.6.6 0 0 1-.44-1L12 1z"/><path d="M3 14.5h3v3.5a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-3.5h3V19a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-4.5z"/></svg>';
aExp.addEventListener("click", ev => {
ev.stopPropagation();
let prof = N()[name];
if (!prof) {
UI.toast("That profile no longer exists.", {
type: "error"
});
return
}
if (typeof ef == "function") ef("ui_click");
UI.copyCode(packCrosshair(prof), "Crosshair code");
});
let aDel = document.createElement("button");
aDel.className = "ch2-gallery-abtn danger";
aDel.setAttribute("data-tooltip", "Delete profile");
aDel.setAttribute("aria-label", "Delete " + name);
aDel.innerHTML =
'<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M9.3 1.5h5.4a1 1 0 0 1 .9.55L16.4 3.5H20a1.2 1.2 0 0 1 0 2.4H4a1.2 1.2 0 0 1 0-2.4h3.6l.8-1.45a1 1 0 0 1 .9-.55z"/><path d="M5 7.5h14l-1.1 12.4a2.5 2.5 0 0 1-2.5 2.3H8.6a2.5 2.5 0 0 1-2.5-2.3L5 7.5z"/></svg>';
aDel.addEventListener("click", async ev => {
ev.stopPropagation();
if (!(await UI.confirm({
title: "Delete Profile",
text: "Delete the crosshair profile \"" +
name + "\"?",
ok: "Delete",
danger: true
}))) return;
let all = N();
if (all[name]) {
delete all[name];
M(all);
if (z() === name) O("");
}
E();
if (typeof ef == "function") ef("ui_click");
});
actions.appendChild(aExp);
actions.appendChild(aDel);
card.appendChild(actions);
card.draggable = true;
card.setAttribute("data-name", name);
card.addEventListener("keydown", ev => {
if (!ev.altKey || ev.target !== card) return;
let d = ev.key === "ArrowLeft" || ev.key === "ArrowUp" ?
-1 : ev.key === "ArrowRight" || ev.key === "ArrowDown" ? 1 : 0;
if (!d) return;
ev.preventDefault();
let r = PO(),
i = r.indexOf(name),
j = i + d;
if (j < 0 || j >= r.length) return;
moveProfile(name, r[j], d > 0);
let again = galGrid.querySelector(
".ch2-gallery-card[data-name=\"" + CSS.escape(
name) + "\"]");
if (again) again.focus();
});
card.addEventListener("click", () => {
y.value = name;
y.dispatchEvent(new Event("change"));
});
card.tabIndex = 0;
card.setAttribute("role", "button");
card.setAttribute("aria-label", "Use profile " + name + (name ===
activeVal ? " (current)" : "") +
". Alt plus arrow keys move it.");
card.addEventListener(
"keydown", ev => {
if (ev.target === card && (ev.key === "Enter" || ev.key === " ")) {
ev.preventDefault();
card.click();
}
});
galGrid.appendChild(card);
});
let newCard = document.createElement("div");
newCard.className = "ch2-gallery-new-card";
newCard.innerHTML =
'<div class="ch2-gallery-new-plus"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"><line x1="12" y1="4" x2="12" y2="20"/><line x1="4" y1="12" x2="20" y2="12"/></svg></div><div class="ch2-gallery-new-label">Create new</div>';
newCard.setAttribute("data-tooltip",
"Create a new profile with default crosshair settings");
newCard.tabIndex = 0;
newCard.setAttribute("role", "button");
newCard.setAttribute(
"aria-label", "Create a new profile");
newCard.addEventListener(
"keydown", ev => {
if (ev.target === newCard && (ev.key === "Enter" || ev.key ===
" ")) {
ev.preventDefault();
newCard.click();
}
});
newCard.addEventListener("click", async () => {
let nm = await nameDlg("New Profile", "");
if (!nm) return;
let all = N();
all[nm] = Object.assign({}, B, {
enabled: true
});
M(all);
E();
y.value = nm;
y.dispatchEvent(new Event("change"));
if (typeof ef == "function") ef("ui_click");
});
galGrid.appendChild(newCard);
};
if (typeof N === "function") {
sschUpdateGallery(N(), PO(), typeof z === "function" ? z() || "" : "");
}
u.appendChild(galWrap);
u.appendChild(enableCard);
u.appendChild(g);
u.appendChild(f);
$();
let armsCard = document.createElement("div");
armsCard.className = "ch2-group-card ch2-card-arms";
let armsTitle = document.createElement("div");
armsTitle.className = "ch2-card-title";
armsTitle.textContent = "Arms";
armsCard.appendChild(armsTitle);
let armsList = document.createElement("div");
armsList.className = "ch2-card-list";
armsCard.appendChild(armsList);
let armsBody = document.createElement("div");
armsBody.className = "ch2-collapse-body";
let _fold = (body, hide) => {
body.style.maxHeight = body.scrollHeight + "px";
void body.offsetHeight;
body.classList.toggle("collapsed", hide);
clearTimeout(body.__ssbFold);
if (!hide) body.__ssbFold = setTimeout(() => {
if (!body.classList.contains("collapsed")) body.style.maxHeight =
"";
}, 400);
};
let j = a("Hide Arms", "hideCrosshair", A, () => _fold(armsBody, A.hideCrosshair));
j.style.marginBottom = "10px";
armsList.appendChild(j);
armsBody.appendChild(n("Color", "armColor", A));
let abRow = n("Outline Color", "armBorder", A);
abRow.style.display = A.armOutlineEnabled ? "" : "none";
armsBody.appendChild(a(
"Outline", "armOutlineEnabled", A, () => {
abRow.style.display = A.armOutlineEnabled ? "" : "none"
}));
armsBody.appendChild(abRow);
armsBody.appendChild(i("Length", "armLength", A, 0, 3, .05));
armsBody.appendChild(i("Width", "armWidth", A, .05, 2, .05));
armsBody.appendChild(i("Opacity", "armOpacity", A, 0, 1, .01));
armsBody.appendChild(i("Rotation", "armRotation", A, 0, 360, 1));
armsBody.appendChild(i("Scale", "armScale", A, .1, 5, .05));
if (A.hideCrosshair) {
armsBody.classList.add("collapsed");
}
armsList.appendChild(armsBody);
f.appendChild(armsCard);
let dotCard = document.createElement("div");
dotCard.className = "ch2-group-card ch2-card-dot";
let dotTitle = document.createElement("div");
dotTitle.className = "ch2-card-title";
dotTitle.textContent = "Center Dot";
dotCard.appendChild(dotTitle);
let dotList = document.createElement("div");
dotList.className = "ch2-card-list";
dotCard.appendChild(dotList);
let dotBody = document.createElement("div");
dotBody.className = "ch2-collapse-body";
let W = a("Hide Center Dot", "hideDot", A, () => _fold(dotBody, A.hideDot));
W.style.marginBottom = "10px";
dotList.appendChild(W);
let SG = a("Hide Center Dot With Shotgun", "hideDotShotgun", A, () => {
if (sschShotgunDot) sschShotgunDot();
});
SG.style.marginBottom = "10px";
dotList.appendChild(SG);
let K = document.createElement("div");
K.className = "ch2-shape-row";
let U = {};
["dot", "plus", "still"].forEach(e => {
let t = document.createElement("button");
t.className = "ch2-shape-btn" + (A.dotShape === e ? " active" : "");
t.textContent = e.charAt(0).toUpperCase() + e.slice(1);
t.addEventListener("click", () => {
A.dotShape = e;
F("dotShape", e);
Object.values(U).forEach(e =>
e.classList.remove("active"));
t.classList.add(
"active");
X.style.display = e === "dot" ? "" : "none";
J.style.display = e === "plus" ? "" : "none";
Q.style.display = e === "still" ? "" : "none";
V.style.display =
e === "still" ? "none" : "";
Z.style.display = e === "still" ? "none" : "";
G();
Y();
ef("ui_click");
});
U[e] = t;
K.appendChild(t);
});
dotBody.appendChild(K);
let V = n("Color", "dotColor", A);
V.style.display = A.dotShape === "still" ? "none" : "";
dotBody.appendChild(V);
let Z = i("Opacity", "dotOpacity", A, 0, 1, .01);
Z.style.display = A.dotShape === "still" ? "none" : "";
dotBody.appendChild(Z);
let X = document.createElement("div");
X.style.display = A.dotShape === "dot" ? "" : "none";
let dbC = n("Outline Color", "dotBorder", A),
dbW = i("Outline Width", "dotBorderWidth", A, 0, .2, .01),
dbShow = () => {
dbC.style.display = dbW.style.display = A.dotOutlineEnabled ? "" : "none"
};
dbShow();
X.appendChild(a("Round (circle)", "dotRound", A));
X.appendChild(i("Scale",
"dotScale", A, .1, 5, .05));
X.appendChild(a("Outline", "dotOutlineEnabled", A,
dbShow));
X.appendChild(dbC);
X.appendChild(dbW);
dotBody.appendChild(X);
let J = document.createElement("div");
J.style.display = A.dotShape === "plus" ? "" : "none";
J.appendChild(i("Length",
"dotPlusLen", A, 1, 40, 1));
J.appendChild(i("Width", "dotPlusWidth", A, 1, 10,
1));
J.appendChild(i("Scale", "plusScale", A, .1, 5, .05));
dotBody.appendChild(
J);
let Q = document.createElement("div");
Q.style.display = A.dotShape === "still" ? "" : "none";
Q.appendChild(n("Color",
"staticColor", A));
Q.appendChild(i("Opacity", "staticOpacity", A, 0, 1, .01));
Q.appendChild(i("Length", "staticLength", A, 0, 3, .05));
Q.appendChild(i("Width",
"staticWidth", A, .05, 2, .05));
Q.appendChild(i("Center Gap", "staticGap", A,
0, 20, 1));
Q.appendChild(i("Scale", "stillScale", A, .1, 5, .05));
let ee = n("Outline Color", "staticBorder", A);
ee.style.display = A.staticOutlineEnabled ? "" : "none";
Q.appendChild(a("Outline",
"staticOutlineEnabled", A, () => {
ee.style.display = A.staticOutlineEnabled ? "" : "none";
G();
Y();
}));
Q.appendChild(ee);
dotBody.appendChild(Q);
if (A.hideDot) {
dotBody.classList.add("collapsed");
}
dotList.appendChild(dotBody);
f.appendChild(dotCard);
sschChRebuild = () => {
let scrollers = () => [t, t.querySelector(".ch2-right-col"), t.querySelector(
".ch2-preview-col")],
keep = scrollers().map(el => el ? el.scrollTop : 0),
ae = document.activeElement,
act = ae && t.contains(ae) && ae.getAttribute("data-ch-act");
G();
Y();
t.innerHTML = "";
e();
scrollers().forEach((el, i) => {
if (el) el.scrollTop = keep[i];
});
let back = act && t.querySelector('[data-ch-act="' + act + '"]');
if (back && back.disabled) back = t.querySelector(
".ch2-hist-btn:not(:disabled)");
if (back) back.focus({
preventScroll: true
});
};
let chH = sschChHist,
chBar = profilesCard.querySelector(".ch2-icon-bar"),
chTools = document.createElement("div"),
chRow = document.createElement("div");
chTools.className = "ch2-prof-tools";
chRow.className = "ch2-hist-row";
chBar.replaceWith(chTools);
chTools.appendChild(chBar);
chTools.appendChild(chRow);
let chSvg = p =>
'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">' +
p + "</svg>",
chIcons = {
undo: chSvg(
'<path d="M8.5 4.5L4 9l4.5 4.5"/><path d="M4.5 9H15a5 5 0 0 1 0 10h-4"/>'
),
redo: chSvg(
'<path d="M15.5 4.5L20 9l-4.5 4.5"/><path d="M19.5 9H9a5 5 0 0 0 0 10h4"/>'
),
revert: chSvg(
'<path d="M4 12A8 8 0 1 0 6.34 6.34L4.3 8.4"/><path d="M4.3 3.9v4.5h4.5"/>'
)
};
let chBtn = (act, label, name, tip, run) => {
let b = document.createElement("button");
b.type = "button";
b.className = "ch2-hist-btn";
b.setAttribute("data-ch-act",
act);
b.setAttribute("aria-label", name);
b.setAttribute("data-tooltip",
tip);
b.innerHTML = chIcons[act] + "<span>" + label + "</span>";
b.addEventListener("click", () => {
if (run()) ef("ui_click");
});
chRow.appendChild(b);
return b
};
let chU = chBtn("undo", "Undo", "Undo", "Undo your last crosshair change (Ctrl+Z).",
() => chH.undo()),
chR = chBtn("redo", "Redo", "Redo", "Redo the change you undid (Ctrl+Y).", () => chH.redo()),
chV = chBtn("revert", "Revert", "Revert to Saved",
"Revert to Saved: put this profile back the way you last saved it.", () => chH.revert());
let chPaint = () => {
chU.disabled = !chH.canUndo();
chR.disabled = !chH.canRedo();
chV.disabled = !
chH.dirty();
};
sschChPaint = chPaint;
chPaint();
let et = document.createElement("button");
et.className = "ch2-reset-btn";
et.id = "ch2-reset-crosshair";
et.textContent =
"Reset Crosshair";
et.style.display = A.enabled ? "" : "none";
et.addEventListener(
"click", async () => {
if ((await UI.confirm({
title: "Reset Crosshair",
text: "Reset all crosshair settings to their defaults?",
ok: "Reset",
danger: true
}))) {
Object.keys(B).forEach(e => {
if (e !== "enabled") A[e] = B[
e];
});
Object.keys(A).forEach(e => F(e, A[e]));
t.innerHTML = "";
e();
G();
}
});
if (!A.enabled) et.style.setProperty("display", "none", "important");
u.appendChild(et);
l.appendChild(u);
t.appendChild(l);
$();
Y();
if (t.__ssbPreviewDispose) t.__ssbPreviewDispose();
const previewNode = document.getElementById("ch2-preview-wrap");
const previewIntersection = window.IntersectionObserver ? new IntersectionObserver(
entries => {
if (entries[0].isIntersecting) Y();
}, {
threshold: .01
}) : null;
if (previewNode && previewIntersection) previewIntersection.observe(previewNode);
const miniRO = window.ResizeObserver ? new ResizeObserver(() => {
let w = mini.clientWidth;
if (w !== mini.__ssbW) {
mini.__ssbW = w;
renderMini();
}
}) : null;
if (miniRO) miniRO.observe(mini);
sschRenderMini = renderMini;
renderMini();
t.__ssbPreviewDispose = () => {
if (previewIntersection) previewIntersection.disconnect();
if (miniRO) miniRO.disconnect();
};
}());
setTimeout(V, 500);

      let eh = em.previousElementSibling;
      if (ep.style.maxHeight = "500px", eh && eh.children.length >= 3) {
        let eu = eh.firstElementChild.className.replace(/\b([a-zA-Z0-9_\-]*active|selected)\b/gi, "").trim(),
          e$ = null;
        function eb(e, t) {
          let o = document.createElement("div");
          o.id = e;
          o.dataset.sschOwn = "1";
          o.className = eu;
          o.tabIndex = 0;
          o.setAttribute("role", "button");
          o.setAttribute("aria-pressed", "false");
          o.addEventListener("keydown", ev => {
            if (ev.key === "Enter" || ev.key === " ") {
              ev.preventDefault();
              ev.stopPropagation();
              o.click();
            }
          });
          o.innerHTML = `<div class="mod-tab-label" style="font-family:inherit;font-weight:900;color:white;display:flex;align-items:center;justify-content:center;width:100%;height:100%;text-shadow:0 2px 4px rgba(0,0,0,0.3)">${t}</div>`;
          return o;
        }
        Array.from(eh.children).forEach(e => {
          let t = Array.from(e.classList).find(e => /active|selected/i.test(e));
          if (t) e$ = t;
        });
        let ex = eb("mod-crosshair-tab", "CROSSHAIR");
        function ev() {
          em.classList.remove("mod-tab-active");
          ep.style.display = "none";
          ex.className = eu;
          if (e$) ex.classList.remove(e$);
          ex.classList.remove("mod-tab-is-active");
          ex.setAttribute("aria-pressed", "false");
          Array.from(eh.children).forEach(e => e.classList.remove("mod-native-dim"));
        }
        let _restoringTab = false;
        function e_(e, t, o, n) {
          e.addEventListener("click", () => {
            const silent = _restoringTab;
            ev();
            (function () {
              let s = em.nextElementSibling;
              for (; s && s.offsetHeight < 30;) s = s.nextElementSibling;
              let o = em.getBoundingClientRect().top,
                vb = sschViewBox(),
                n = s ? s.getBoundingClientRect().top : vb.top + vb.height - 90,
                a = Math.max(150, n - o - 12) + "px";
              ep.style.maxHeight = a;
            }());
            t.style.display = "block";
            em.classList.add("mod-tab-active");
            Array.from(eh.children).forEach(c => {
              if (c !== ex) c.classList.add("mod-native-dim");
            });
            e.classList.add(e$ || "active");
            e.classList.add("mod-tab-is-active");
            e.setAttribute("aria-pressed", "true");
            if (sschRequestLayout) sschRequestLayout();
            if (n) n();
            localStorage.setItem("ch2-lastTab", o);
            if (!silent) ef("ui_toggletab");
          });
        }
        eh.style.display = "flex";
        eh.classList.add("mod-tab-strip");
        Array.from(eh.children).forEach(e => {
          e.style.flex = "1";
          if (e.__ssbNativeTabClick) e.removeEventListener("click", e.__ssbNativeTabClick);
          e.__ssbNativeTabClick = () => {
            if (em.classList.contains("mod-tab-active") && e.classList.contains(e$ || "active")) ef("ui_toggletab");
            ev();
            localStorage.setItem("ch2-lastTab", "native");
          };
          e.addEventListener("click", e.__ssbNativeTabClick);
        });
        e_(ex, ep, "crosshair", () => {
          ep.classList.remove("pm-enter");
          void ep.offsetWidth;
          ep.classList.add("pm-enter");
          clearTimeout(ep.__pmEnter);
          ep.__pmEnter = setTimeout(() => ep.classList.remove("pm-enter"), 400);
          Y();
          if (sschRenderMini) sschRenderMini();
        });
        eh.appendChild(ex);
        let e0 = false;
        function ew() {
          let e = localStorage.getItem("ch2-lastTab");
          _restoringTab = true;
          try {
            if (e === "crosshair") ex.click();
          } finally {
            _restoringTab = false;
          }
          e0 = true;
        }
        let tabIntersection = window.IntersectionObserver ? new IntersectionObserver(e => {
          if (e[0].isIntersecting && !e0) ew();
          else if (!e[0].isIntersecting) e0 = false;
        }, { threshold: 0.01 }) : null;
        if (tabIntersection) tabIntersection.observe(eh);
        let ek = new MutationObserver(() => {
          let e = eh.offsetWidth > 0 || eh.offsetHeight > 0;
          if (e && !e0) ew();
          else if (!e) e0 = false;
        });
        [em, em.parentElement, em.parentElement && em.parentElement.parentElement].filter(Boolean)
          .forEach(e => ek.observe(e, { attributes: true, attributeFilter: ["style", "class"] }));
        ep.__ssbTabsDispose = () => {
          ek.disconnect();
          if (tabIntersection) tabIntersection.disconnect();
        };
      } else {
        t.appendChild(ep);
        ep.style.display = "block";
      }
    } catch (e) {
      console.error("[Crosshair Mod] injectSettings error:", e);
    }
  };

  let _ssbOwnSel = '#mod-crosshair-section,#mod-settings-footer,[id^="mod-"],[id^="ssch-"],[id^="ch2-"],style,script,link';
  function _ssbOwnRec(r) {
    let t = r.target.nodeType === 1 ? r.target : r.target.parentElement;
    if (t && t.closest(_ssbOwnSel)) return true;
    for (let n of r.addedNodes)
      if (n.nodeType === 1 && !n.matches(_ssbOwnSel)) return false;
    for (let n of r.removedNodes)
      if (n.nodeType === 1 && !n.matches(_ssbOwnSel)) return false;
    return true;
  }

  function ensureUiOverrides() { if (!active || document.getElementById('ssch-ui-overrides')) return; const style = document.createElement('style'); style.id = 'ssch-ui-overrides'; style.textContent = `/* Remove canvas focus outline (white ring on play) */
#canvas, #canvas:focus, #canvas:focus-visible { outline: none !important; -webkit-tap-highlight-color: transparent !important; }
/* Fix Manage-section button heights */
/* Force the blue (ch2-profile-btn) and red (ch2-reset-btn) buttons to match */
.ch2-profile-btn, .ch2-reset-btn { height: 40px !important; font-size: 14px !important; box-sizing: border-box !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; }

#mod-crosshair-section .ch2-preview-col { gap: 0px !important; overflow-y: auto !important; scrollbar-width: none !important; /* Hide scrollbar for a clean look */
flex: 0 0 calc(40% - 15px) !important; }
#mod-crosshair-section .ch2-right-col { overflow-y: auto !important; padding-bottom: 40px !important; flex: 0 0 calc(60% - 15px) !important; }
#mod-crosshair-section .ch2-preview-col .ch2-group-card { padding: 6px 10px !important; margin-bottom: 6px !important; }
#mod-crosshair-section .ch2-preview-col .ch2-card-title { font-size: 13px !important; margin-bottom: 4px !important; }
#mod-crosshair-section .ch2-preview-wrap { height: 160px !important; margin-bottom: 4px !important; }
#mod-crosshair-section .ch2-preview-col .ch2-control-row { margin-bottom: 0px !important; gap: 8px !important; }
#mod-crosshair-section .ch2-preview-col .ch2-color { width: 38px !important; height: 24px !important; border-radius: 5px !important; }
#mod-crosshair-section .ch2-preview-col .ch2-hex { width: 68px !important; height: 24px !important; font-size: 12px !important; padding: 0 4px !important; border-width: 1.5px !important; border-radius: 5px !important; }
#mod-crosshair-section .ch2-preview-col .ch2-icon-bar { margin-top: 6px !important; margin-bottom: 0px !important; }

/* GALLERY button in the crosshair Profiles card */
#ch2-open-gallery-btn { height:51px !important; width:100% !important; margin:0 !important; padding:0 10px !important; border:none !important; border-radius:6px !important; outline:none !important; background:var(--ssb-yolk) !important; box-shadow:0 3px 0 var(--ssb-yolk-shadow) !important; color:#fff !important; font-family:"Nunito",system-ui,sans-serif !important; font-size:14px !important; font-weight:800 !important; letter-spacing:0.3px !important; text-transform:uppercase !important; white-space:nowrap !important; text-shadow:0 1px 2px rgba(0,0,0,0.3) !important; cursor:pointer !important; transition:all 0.1s !important; display:flex !important; align-items:center !important; justify-content:center !important; flex-direction:column !important; gap:2px !important; box-sizing:border-box !important; }
#ch2-open-gallery-btn:hover { background:var(--ssb-yolk-hi) !important; box-shadow:0 3px 0 #b33e00 !important; }
#ch2-open-gallery-btn:active { transform:translateY(2px) !important; box-shadow:0 1px 0 #b33e00 !important; }

/* Preview background swatches (Preview card title row) */
#mod-crosshair-section .ch2-bg-swatches { display:flex; align-items:center; gap:5px; }
#mod-crosshair-section .ch2-bg-swatches .ssb-new-pill { margin:0 3px 0 0; font-size:10px; vertical-align:baseline; }
#mod-crosshair-section .ch2-bg-swatch { width:18px; height:18px; margin:0; padding:0; border:2px solid #fff; border-radius:50%; box-shadow:0 0 0 1.5px rgba(12,87,111,0.45); cursor:pointer; transition:transform 0.1s; }
#mod-crosshair-section .ch2-bg-swatch:hover { transform:scale(1.15); }

/* Crosshair previews (live preview, gallery cards, mini selector) are drawn in em from a 24px wrapper. The game's
"* { font-size: 1.95vh }" would otherwise give every arm its own screen-height-based size, so arms looked twice as
big at 1440p/100% as at 720p or 200% scaling. Only elements without their own font-size inherit. */
:is(#ch2-preview-wrap, .ch2-gallery-mini-preview, .ch2-mini-tile) div:not([style*="font-size"]) { font-size: inherit !important; }
/* Mini profile selector (Profiles card) */
#mod-crosshair-section .ch2-mini-row { display:flex; gap:6px; margin:8px 0 0; min-width:0; }
#mod-crosshair-section .ch2-mini-row[hidden] { display:none; }
#mod-crosshair-section .ch2-mini-tile, #mod-crosshair-section .ch2-mini-more { flex:0 0 44px; width:44px; height:44px; margin:0; padding:0; border:2px solid transparent; border-radius:8px; box-sizing:border-box; cursor:pointer; }
#mod-crosshair-section .ch2-mini-tile { position:relative; overflow:hidden; background:#87ceeb; box-shadow:0 2px 0 var(--ssb-card-shadow); }
#mod-crosshair-section .ch2-mini-tile:hover { transform:translateY(-1px); }
#mod-crosshair-section .ch2-mini-tile.selected { border-color:#ffc900; box-shadow:0 2px 0 #d3a000; }
#mod-crosshair-section .ch2-mini-more { background:var(--ssb-yolk); box-shadow:0 2px 0 var(--ssb-yolk-shadow); color:#fff; font-family:"Nunito",system-ui,sans-serif; font-size:14px; font-weight:900; text-shadow:0 1px 2px rgba(0,0,0,0.3); }
#mod-crosshair-section .ch2-mini-more:hover { background:var(--ssb-yolk-hi); }
#mod-crosshair-section .ch2-mini-tile:focus-visible, #mod-crosshair-section .ch2-mini-more:focus-visible { outline:3px solid var(--ssb-focus); outline-offset:2px; }
.ch2-gallery-hint { margin-left:10px; font-family:"Nunito",system-ui,sans-serif; font-size:12px; font-weight:700; text-transform:none; color:var(--ssb-muted); }
.ch2-gallery-card.ch2-dragging { opacity:0.45 !important; }
.ch2-gallery-card.ch2-drop-before { box-shadow:-5px 0 0 var(--ssb-yolk), 0 4px 0 var(--ssb-card-shadow) !important; }
.ch2-gallery-card.ch2-drop-after { box-shadow:5px 0 0 var(--ssb-yolk), 0 4px 0 var(--ssb-card-shadow) !important; }

/* Gallery Styles */
.ch2-gallery-grid { display: grid !important; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)) !important; gap: 16px !important; padding: 12px 0 !important; }
.ch2-gallery-card { background: var(--ssb-card) !important; border: 2px solid transparent !important; border-radius: 10px !important; box-shadow: 0 4px 0 var(--ssb-card-shadow) !important; padding: 12px !important; cursor: pointer !important; transition: all 0.15s ease-in-out !important; display: flex !important; flex-direction: column !important; align-items: center !important; gap: 10px !important; }
.ch2-gallery-card:hover { background: var(--ssb-card-hi) !important; box-shadow: 0 4px 0 var(--ssb-card-shadow-hi) !important; transform: translateY(-2px) !important; }
.ch2-gallery-card:active { transform: translateY(2px) !important; box-shadow: 0 1px 0 var(--ssb-card-shadow) !important; }
.ch2-gallery-card { position: relative !important; overflow: visible !important; }
.ch2-gallery-card.selected { background: var(--ssb-card) !important; border: 2.5px solid #ffc900 !important; box-shadow: 0 4px 0 var(--ssb-card-shadow) !important; }
.ch2-gallery-card.selected:hover { background: var(--ssb-card-hi) !important; box-shadow: 0 4px 0 var(--ssb-card-shadow-hi) !important; transform: translateY(-2px) !important; }
.ch2-gallery-card.selected:active { transform: translateY(2px) !important; box-shadow: 0 1px 0 var(--ssb-card-shadow) !important; }
.ch2-gallery-card.selected .ch2-gallery-title { color: #cf9700 !important; }
.ch2-gallery-badge { position: absolute !important; top: -9px !important; right: -9px !important; width: 24px !important; height: 24px !important; border-radius: 50% !important; background: #ffc900 !important; box-shadow: 0 2px 0 #d3a000 !important; display: flex !important; align-items: center !important; justify-content: center !important; z-index: 6 !important; pointer-events: none !important; }
.ch2-gallery-actions { position: absolute !important; top: 16px !important; right: 16px !important; display: flex !important; gap: 4px !important; opacity: 0 !important; transition: opacity 0.12s ease !important; z-index: 5 !important; }
.ch2-gallery-card:hover .ch2-gallery-actions,
.ch2-gallery-card:focus-within .ch2-gallery-actions { opacity: 1 !important; }
@media (hover: none) { .ch2-gallery-actions { opacity: 1 !important; } }
.ch2-gallery-card:focus-visible, .ch2-gallery-new-card:focus-visible { outline: 3px solid var(--ssb-focus) !important; outline-offset: 2px !important; }
.ch2-gallery-abtn { width: 24px !important; height: 24px !important; border: none !important; border-radius: 6px !important; background: var(--ssb-blue) !important; box-shadow: 0 2px 0 var(--ssb-ink) !important; color: #ffffff !important; cursor: pointer !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; padding: 0 !important; transition: all 0.1s ease !important; }
.ch2-gallery-abtn:hover { background: var(--ssb-blue-hi) !important; transform: translateY(-1px) !important; }
.ch2-gallery-abtn.danger { background: var(--ssb-red) !important; box-shadow: 0 2px 0 var(--ssb-red-shadow) !important; }
.ch2-gallery-abtn.danger:hover { background: var(--ssb-red-hi) !important; }
.ch2-gallery-abtn svg { pointer-events: none !important; }
.ch2-gallery-new-card { background: rgba(255,255,255,0.18) !important; border: 2.5px dashed var(--ssb-blue) !important; border-radius: 10px !important; cursor: pointer !important; display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important; gap: 10px !important; min-height: 150px !important; transition: all 0.15s ease !important; box-sizing: border-box !important; }
.ch2-gallery-new-card:hover { background: rgba(255,255,255,0.32) !important; transform: translateY(-2px) !important; }
.ch2-gallery-new-plus { width: 42px !important; height: 42px !important; border-radius: 50% !important; background: var(--ssb-yolk) !important; box-shadow: 0 3px 0 var(--ssb-yolk-shadow) !important; display: flex !important; align-items: center !important; justify-content: center !important; }
.ch2-gallery-new-label { color: var(--ssb-ink) !important; font-size: 11px !important; font-weight: 900 !important; text-transform: uppercase !important; text-align: center !important; letter-spacing: 0.5px !important; }
.ch2-gallery-mini-preview { width: 100% !important; height: 110px !important; background: #87ceeb !important; border-radius: 6px !important; border: none !important; position: relative !important; overflow: hidden !important; box-sizing: border-box !important; }
.ch2-gallery-title { color: var(--ssb-ink) !important; font-size: 13.5px !important; font-weight: 900 !important; text-transform: uppercase !important; text-align: center !important; letter-spacing: 0.5px !important; text-shadow: 0 1px 1px rgba(255, 255, 255, 0.5) !important; width: 100% !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }
.ch2-gallery-header { display: flex !important; align-items: center !important; justify-content: space-between !important; margin-bottom: 15px !important; padding-bottom: 10px !important; border-bottom: 2px solid rgba(33,106,128,0.15) !important; }
.ch2-gallery-back-btn { background: var(--ssb-blue) !important; border: none !important; outline: none !important; box-shadow: 0 3.5px 0 var(--ssb-ink) !important; color: #ffffff !important; border-radius: 8px !important; padding: 6px 14px !important; font-size: 13px !important; font-weight: 800 !important; cursor: pointer !important; transition: all 0.1s !important; }
.ch2-gallery-back-btn:hover { background: var(--ssb-blue-hi) !important; box-shadow: 0 3.5px 0 var(--ssb-blue-shadow) !important; }
.ch2-gallery-back-btn:active { transform: translateY(2px) !important; box-shadow: 0 1px 0 var(--ssb-ink) !important; }
/* Make the slider dot bigger */
.mod-slider::-webkit-slider-thumb, .ch2-slider::-webkit-slider-thumb { width: 21px !important; height: 21px !important; border: 4.5px solid #ffffff !important; margin-top: -7px !important; /* Center the larger dot */ }
.mod-slider::-moz-range-thumb, .ch2-slider::-moz-range-thumb { width: 21px !important; height: 21px !important; border: 4.5px solid #ffffff !important; }

/* Keep track height thin */
.ch2-slider { height: 6px !important; }

.ch2-label { font-size: 14px !important; }
.ch2-num, .ch2-hex { height: 30px !important; font-size: 14px !important; padding: 0 8px !important; border: 2px solid var(--ssb-blue) !important; border-radius: 6px !important; }
.ch2-num { width: 60px !important; }
.ch2-hex { width: 80px !important; }
`; (document.head || document.documentElement).appendChild(style); }
  function bootScaleModule() {
  "use strict";
  const REF_BASE_PX = 21.06, VAR_NAME = "--ssch-ui-scale", STYLE_ID = "ssch-ui-scale-style", CH_VAR = "--ssch-ch-scale";
  const ROOTS = ["#mod-crosshair-section", "#ssch-dialog-panel", "#ssch-toast-stack", "#ssch-global-tooltip"];
  function ensureStyle() {
    let el = document.getElementById(STYLE_ID);
    if (!el) {
      el = document.createElement("style");
      el.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(el);
      el.textContent = ROOTS.join(", ") + " { zoom: var(" + VAR_NAME + ", 1); }\n" +
        "#mod-crosshair-section { max-height: calc(min(48vh, 100vh - 330px) / var(" + VAR_NAME + ", 1)) !important; min-width: 0; container-type: inline-size; }\n" +
        "#popupInnards.mod-tab-active { height: min(calc(25em + var(--ss-space-xl) - var(--ss-space-md)), calc(100vh - 330px)); min-height: 0; margin-bottom: var(--ss-space-md) !important; width: min(43.5em, calc(100vw - 6em)) !important; }\n" +
        "#mod-crosshair-section .ch2-check-label input[type=checkbox] { width:1px; height:1px; }\n" +
        "#mod-crosshair-section input:focus-visible ~ .ch2-check-box { outline:3px solid var(--ssb-focus); outline-offset:3px; }\n" +
        ":is(#mod-crosshair-section,#ssch-dialog-panel) :is(button,input,select):focus-visible, #mod-crosshair-tab:focus-visible { outline:3px solid var(--ssb-focus)!important; outline-offset:2px; }\n" +
        "#mod-crosshair-section .ch2-control-row, #mod-crosshair-section .ch2-control-right { flex-wrap:wrap; }\n" +
        "#mod-crosshair-section .ch2-label { white-space:normal; }\n" +
        "#mod-crosshair-section .ch2-check-label { position:relative; }\n" +
        "#ssch-global-tooltip { max-width:min(250px,calc((100vw - 24px) / var(" + VAR_NAME + ", 1)))!important; box-sizing:border-box; overflow-wrap:anywhere; }\n" +
        "@container (max-width:520px) { #mod-crosshair-section .ch2-top { flex-direction:column; gap:16px; } #mod-crosshair-section .ch2-preview-col { position:static; width:min(100%,300px); align-self:center; flex:none!important; } #mod-crosshair-section .ch2-right-col { width:100%; } }\n" +
        "@media (prefers-reduced-motion:reduce) { :is(#mod-crosshair-section,#ssch-dialog-overlay,#ssch-toast-stack) *, #ssch-global-tooltip { animation:none!important; transition:none!important; scroll-behavior:auto!important; } }";
    }
    return el;
  }
  function fitPass(globalScale) {
    const el = document.getElementById("mod-crosshair-section");
    if (!el || !el.offsetParent) return;
    const vw = document.documentElement.clientWidth || window.innerWidth, vh = document.documentElement.clientHeight || window.innerHeight;
    const parentW = el.parentElement ? el.parentElement.clientWidth : 0;
    const key = globalScale + "|" + vw + "x" + vh + "|" + parentW + "|" + el.scrollHeight + "|" + el.childElementCount;
    if (el.__ssbFitKey === key) return;
    el.__ssbFitKey = key;
    let z = globalScale;
    el.style.zoom = "";
    for (let i = 0; i < 5; i++) {
      const cw = el.clientWidth, sw = el.scrollWidth, rect = el.getBoundingClientRect();
      let shrink = 1;
      if (cw && sw > cw) shrink = Math.min(shrink, cw / sw);
      if (rect.width && rect.right > vw - 8) shrink = Math.min(shrink, (vw - 8 - rect.left) / rect.width);
      if (shrink >= 0.999) break;
      z = Math.max(0.5, Math.round(z * shrink * 0.995 * 1000) / 1000);
      el.style.zoom = String(z);
    }
    if (z >= globalScale - 0.001 && el.style.zoom) el.style.zoom = "";
  }
  let _last = 0, _lastCh = 0;
  function applyScale() {
    if (!active) return;
    if (document.hidden || document.pointerLockElement) return;
    let base = parseFloat(getComputedStyle(document.documentElement).fontSize);
    let scale = base > 0 ? base / REF_BASE_PX : (window.innerHeight || 1080) / 1080;
    if (!Number.isFinite(scale) || scale <= 0) scale = 1;
    if (Math.abs(scale - 1) < 0.02) scale = 1;
    scale = Math.round(scale * 1000) / 1000;
    if (scale !== _last) {
      _last = scale;
      document.documentElement.style.setProperty(VAR_NAME, String(scale));
    }
    if (scale !== _lastCh) {
      _lastCh = scale;
      document.documentElement.style.setProperty(CH_VAR, String(scale));
    }
    fitPass(scale);
  }
  let frame = null, retry = null, observed = [], ro = null, mo = null;
  function requestLayout() {
    if (!active || document.hidden || document.pointerLockElement || frame !== null) return;
    frame = requestAnimationFrame(() => { frame = null; applyScale(); });
  }
  sschRequestLayout = requestLayout;
  function cancelLayout() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    clearTimeout(retry);
    retry = null;
  }
  function disconnectRoots() {
    if (ro) { ro.disconnect(); ro = null; }
    if (mo) { mo.disconnect(); mo = null; }
    observed = [];
  }
  function bindRoots() {
    if (!active) { disconnectRoots(); return; }
    const root = document.getElementById("mod-crosshair-section");
    const targets = root ? [root, root.parentElement].filter(Boolean) : [];
    if (targets.length === observed.length && targets.every((el, n) => el === observed[n])) return;
    disconnectRoots();
    observed = targets;
    if (window.ResizeObserver && targets.length) {
      ro = new ResizeObserver(requestLayout);
      targets.forEach(el => ro.observe(el));
    }
    if (root) {
      mo = new MutationObserver(records => {
        if (records.some(r => !r.target.closest?.("#ch2-preview-wrap") && (r.type === "childList" || r.attributeName === "class" || r.attributeName === "hidden"))) requestLayout();
      });
      mo.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden"] });
    }
    requestLayout();
  }
  sschScaleCtrl = {
    start() {
      if (!active) return;
      ensureStyle();
      _last = 0;
      _lastCh = 0;
      bindRoots();
      requestLayout();
    },
    stop() {
      cancelLayout();
      disconnectRoots();
      _last = 0;
      _lastCh = 0;
    },
    bindRoots,
    ensureStyle
  };
  function bootScale() {
    ensureStyle();
    requestLayout();
    bindRoots();
    window.addEventListener("resize", requestLayout);
    document.addEventListener("fullscreenchange", requestLayout);
    if (document.fonts) document.fonts.ready.then(requestLayout);
    document.addEventListener("click", e => {
      if (!active) return;
      if (!e.target.closest?.("#mod-crosshair-section,#mod-crosshair-tab")) return;
      requestLayout();
      clearTimeout(retry);
      retry = setTimeout(requestLayout, 180);
    }, true);
    function reconcile() {
      cancelLayout();
      if (!active || document.hidden || document.pointerLockElement) {
        disconnectRoots();
      } else {
        ensureStyle();
        bindRoots();
        requestLayout();
      }
    }
    document.addEventListener("visibilitychange", reconcile);
    document.addEventListener("pointerlockchange", reconcile);
    window.addEventListener("pagehide", cancelLayout);
    if (document.readyState !== "complete") window.addEventListener("load", requestLayout, { once: true });
    sschMenuPoll(() => {
      if (!active) return;
      ensureStyle();
      bindRoots();
      if (_last && !document.documentElement.style.getPropertyValue(VAR_NAME)) {
        _last = 0;
        requestLayout();
      }
    }, 2000);
  }
  bootScale();
  }

  // ---- Lifecycle, Better HUD Coexistence & Mod Menu Integration ----
  function start() {
    if (active || betterHud()) return;
    active = true;
    ensureTokens();
    ensureUiOverrides();
    if (!sschBootedScale) {
      sschBootedScale = true;
      bootScaleModule();
    } else if (sschScaleCtrl) {
      sschScaleCtrl.start();
    }
    sschMenuPoll.reconcile();
    V();
    eW();
    if (sschScaleCtrl) sschScaleCtrl.bindRoots();
    if (!sschModObs) {
      sschModObs = new MutationObserver(e => {
        if (!active) return;
        for (let t of e) {
          if (!_ssbOwnRec(t)) {
            clearTimeout(sschModObsT);
            sschModObsT = setTimeout(eW, 100);
            return;
          }
        }
      });
    }
    if (document.body || document.documentElement) {
      sschModObs.observe(document.body || document.documentElement, { childList: true, subtree: true });
    }
  }

  function stop() {
    if (!active) return;
    active = false;
    clearTimeout(sschModObsT);
    clearTimeout(sschRszT);
    sschMenuPoll.stop();
    if (sschScaleCtrl) sschScaleCtrl.stop();
    if (sschModObs) sschModObs.disconnect();
    if (sschSgObs) { sschSgObs.disconnect(); sschSgObs = null; }
    if (_chIO) { _chIO.disconnect(); _chIO = null; }
    const tab = document.getElementById("mod-crosshair-tab");
    const ownTabWasActive = !!(tab && tab.dataset.sschOwn === "1" && tab.classList.contains("mod-tab-is-active"));
    const ep = document.getElementById("mod-crosshair-section");
    if (ep && ep.dataset.sschOwn === "1") {
      if (ep.__ssbPreviewDispose) ep.__ssbPreviewDispose();
      if (ep.__ssbTabsDispose) ep.__ssbTabsDispose();
      ep.remove();
    }
    if (tab && tab.dataset.sschOwn === "1") tab.remove();
    const ft = document.getElementById("mod-settings-footer");
    if (ft && ft.dataset.sschOwn === "1") ft.remove();
    if (ownTabWasActive) document.getElementById("popupInnards")?.classList.remove("mod-tab-active");
    [
      "ssch-tokens", "ssch-ui-style", "ssch-settings-style", "ssch-crosshair-compact",
      "ssch-ui-overrides", "ssch-ui-scale-style", "ssch-toast-stack", "ssch-dialog-overlay",
      "ssch-global-tooltip", "ssch-arm-style", "ssch-dot-style", "ssch-static-style",
      "ssch-hide-style", "ssch-spec-hide", "ssch-sg-hide", "ssch-static-cont"
    ].forEach(id => {
      document.getElementById(id)?.remove();
    });
    document.documentElement.style.removeProperty("--ssch-ui-scale");
    document.documentElement.style.removeProperty("--ssch-ch-scale");
  }

  function standDown() {
    if (!betterHud()) return false;
    stop();
    try { pageWin.ssModMenu?.unregister?.("crosshair-mod"); } catch (e) {}
    return true;
  }

  function openSettings() {
    if (betterHud()) return;
    const settings = document.getElementById("settings");
    if (!settings || !settings.getClientRects().length) {
      const btn = document.querySelector(".main-nav-item-bg.Pause-Settings, #Pause-Settings, [onclick*='onOptionsPopup']");
      if (btn) btn.click();
      else if (typeof pageWin.vueApp?.onOptionsPopup === "function") pageWin.vueApp.onOptionsPopup();
    }
    setTimeout(() => {
      eW();
      document.getElementById("mod-crosshair-tab")?.click();
    }, 60);
  }

  document.addEventListener("pointerlockchange", () => {
    if (document.pointerLockElement) {
      sschModObs?.disconnect();
    } else if (active && !document.hidden && document.body) {
      sschModObs?.observe(document.body, { childList: true, subtree: true });
      eW();
    }
  });

  document.addEventListener("visibilitychange", () => {
    clearTimeout(sschModObsT);
    if (document.hidden) sschModObs?.disconnect();
    else if (active && !document.pointerLockElement && document.body) {
      sschModObs?.observe(document.body, { childList: true, subtree: true });
      eW();
    }
  });

  const boot = () => {
    if (standDown()) return;
    if (document.body) {
      start();
      initTooltip();
    } else {
      document.addEventListener("DOMContentLoaded", () => {
        if (!standDown()) {
          start();
          initTooltip();
        }
      }, { once: true });
    }
  };
  boot();

  let bhChecks = 0;
  const bhTimer = setInterval(() => {
    if (standDown() || ++bhChecks >= 20) clearInterval(bhTimer);
  }, 500);

  (pageWin.ssModMenuQueue = pageWin.ssModMenuQueue || []).push({
    id: "crosshair-mod",
    name: "Crosshair Mod",
    version: VERSION,
    group: "mod",
    description: "In-game Crosshair Customizer (Settings ▸ CROSSHAIR): arms, center dot/plus/static cross, outlines, live preview, saved profiles & gallery, undo/redo, and X- / SSB- / Valorant codes.",
    enable() { start(); },
    disable() { stop(); },
    openSettings
  });

  pageWin.ssCrosshairMod = {
    open: openSettings,
    enable: () => { A.enabled = true; F("enabled", true); G(); Y(); },
    disable: () => { A.enabled = false; F("enabled", false); G(); Y(); },
    isEnabled: () => Boolean(A.enabled),
    exportCode: () => packCrosshair(A),
    importCode: code => {
      const p = unpackCrosshair(String(code || "").trim());
      _chTrack();
      Object.assign(A, p, { enabled: true });
      Object.keys(B).forEach(k => F(k, A[k]));
      O("");
      _chCommit();
      G();
      Y();
      return p;
    },
    version: VERSION
  };

  // install-counter:begin
  // Install counter: one anonymous hit per browser, sent once and never again (key "ssCrosshairMod-install-counted").
  // Nothing is sent but the hit itself: no settings, names or IDs. Total: abacus.jasoncameron.dev/get/virojet-crosshair-mod/installs
  (() => {
    const KEY = "ssCrosshairMod-install-counted";
    try { if (localStorage.getItem(KEY)) return; } catch (e) { return; }
    setTimeout(() => {
      fetch("https://abacus.jasoncameron.dev/hit/virojet-crosshair-mod/installs", { credentials: "omit", referrerPolicy: "no-referrer" })
        .then(r => { if (r.ok) localStorage.setItem(KEY, "1"); })
        .catch(() => {});
    }, 8000);
  })();
  // install-counter:end
})();
