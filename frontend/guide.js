// App guide: short speech bubbles that point at the bottom navigation tabs, one tab at a time.
// It opens by itself once for each account (on the first visit to Home) and can be replayed from Profile.
// Texts are written in English here; the interface translator turns them into Indonesian when needed.

import {app} from "./ui.js";
import {session} from "./session.js";

const steps = [
  {tab: "home", title: "Home",
    text: "Your home base. See your puzzle and points, pick up where you left off, and jump straight into a Challenge."},
  {tab: "explore", title: "Explore",
    text: "Choose a culture to learn its dance, music, attire, and food, plus fun facts and where it comes from. Finish its Mini Quiz to earn a badge."},
  {tab: "detect", title: "Detect",
    text: "Take or upload a face photo to get a model estimate, then open that culture. It is only an estimate and can be wrong."},
  {tab: "challenge", title: "Challenge",
    text: "Play Quick Quiz or Guess the Picture. Every correct answer earns points, and every 50 points unlocks a puzzle piece."},
  {tab: "account", title: "Profile",
    text: "See your badges, puzzle, and stats. Change your photo or language here, and replay this guide anytime."},
];

const STYLE_ID = "guide-style";
const css = `
.guide-layer { position: fixed; inset: 0; z-index: 2000; }
.guide-ring { position: fixed; border-radius: 14px; pointer-events: none; box-shadow: 0 0 0 3px #fff, 0 0 0 9999px #2b130d99; animation: guide-pulse 1.8s ease-in-out infinite; }
@keyframes guide-pulse { 0%, 100% { box-shadow: 0 0 0 3px #fff, 0 0 0 9999px #2b130d99; } 50% { box-shadow: 0 0 0 6px #ffffffcc, 0 0 0 9999px #2b130d99; } }
@media (prefers-reduced-motion: reduce) { .guide-ring { animation: none; } }
.guide-bubble { position: fixed; box-sizing: border-box; padding: 14px 16px 12px; border-radius: 16px; background: #fffaf4; color: #572723; box-shadow: 0 10px 28px #2b130d66; font-family: inherit; }
.guide-bubble:focus { outline: none; }
.guide-bubble h2 { margin: 0 0 4px; font-size: 1.05rem; }
.guide-bubble p { margin: 0; font-size: .88rem; line-height: 1.4; }
.guide-bubble .guide-step { margin-bottom: 2px; font-size: .74rem; font-weight: 700; color: #a64737; }
.guide-arrow { position: absolute; bottom: -8px; width: 16px; height: 16px; background: #fffaf4; transform: rotate(45deg); border-radius: 3px; }
.guide-actions { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 12px; }
.guide-actions .guide-nav { display: flex; gap: 8px; }
.guide-actions button { font: inherit; font-size: .86rem; cursor: pointer; }
.guide-skip { background: none; border: 0; padding: 6px 2px; color: #572723; text-decoration: underline; }
.guide-back { background: #fff; border: 1px solid #c9a78f; color: #572723; border-radius: 10px; padding: 7px 12px; }
.guide-next { background: #a64737; border: 0; color: #fff; border-radius: 10px; padding: 7px 16px; font-weight: 700; }
.guide-actions button:focus-visible { outline: 2px solid #572723; outline-offset: 2px; }
`;

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = css;
  document.head.append(style);
}

const seenKey = id => `nusaquest-guide:${id}`;

function hasSeen(id) {
  try {
    return localStorage.getItem(seenKey(id)) === "seen";
  } catch {
    return true; // storage blocked: never nag, the Profile button still works
  }
}

function markSeen(id) {
  try {
    localStorage.setItem(seenKey(id), "seen");
  } catch {
    // Nothing to do; the guide can still be replayed manually.
  }
}

let layer;
let index = 0;
let appObserver;
let placeFrame = 0;

const bubble = () => layer.querySelector(".guide-bubble");

function elements() {
  return {
    ring: layer.querySelector(".guide-ring"),
    bubble: layer.querySelector(".guide-bubble"),
    arrow: layer.querySelector(".guide-arrow"),
  };
}

function place() {
  if (!layer) return;
  const {ring, bubble, arrow} = elements();
  const tab = app.querySelector(`.dash-nav a[href="#${steps[index].tab}"]`);
  if (!tab) { // the page is still being drawn; the observer tries again
    ring.hidden = true;
    return;
  }
  const tabBox = tab.getBoundingClientRect();
  const frame = app.getBoundingClientRect();
  ring.hidden = false;
  Object.assign(ring.style, {
    left: `${tabBox.left - 4}px`, top: `${tabBox.top - 4}px`,
    width: `${tabBox.width + 8}px`, height: `${tabBox.height + 8}px`,
  });
  const width = Math.min(300, frame.width - 24);
  const left = Math.min(Math.max(tabBox.left + tabBox.width / 2 - width / 2, frame.left + 12), frame.right - width - 12);
  Object.assign(bubble.style, {width: `${width}px`, left: `${left}px`, bottom: `${window.innerHeight - tabBox.top + 16}px`});
  arrow.style.left = `${Math.min(Math.max(tabBox.left + tabBox.width / 2 - left - 8, 18), width - 34)}px`;
}

function schedulePlace() {
  cancelAnimationFrame(placeFrame);
  placeFrame = requestAnimationFrame(place);
}

function render() {
  const step = steps[index];
  const last = index === steps.length - 1;
  layer.querySelector(".guide-step").textContent = `${index + 1} / ${steps.length}`;
  layer.querySelector("#guide-title").textContent = step.title;
  layer.querySelector("#guide-text").textContent = step.text;
  layer.querySelector(".guide-back").hidden = index === 0;
  layer.querySelector(".guide-next").textContent = last ? "Done" : "Next";
  // Showing the page that belongs to the tab makes the explanation easier to follow.
  if (location.hash.slice(1).split("/")[0] !== step.tab) location.hash = step.tab;
  schedulePlace();
  bubble().focus({preventScroll: true}); // announces the step to screen readers without a focus ring on a button
}

function finish() {
  if (!layer) return;
  appObserver?.disconnect();
  window.removeEventListener("resize", schedulePlace);
  document.removeEventListener("keydown", onKey, true);
  layer.remove();
  layer = undefined;
  app.inert = false;
  if (location.hash.slice(1).split("/")[0] !== "home") location.hash = "home";
}

function onKey(event) {
  if (event.key === "Escape") {
    event.preventDefault();
    finish();
  }
}

export function startGuide() {
  if (layer || !session?.user?.id) return;
  markSeen(session.user.id);
  ensureStyles();
  index = 0;
  layer = document.createElement("div");
  layer.className = "guide-layer";
  layer.innerHTML = `<div class="guide-ring" aria-hidden="true" hidden></div>
    <div class="guide-bubble" tabindex="-1" role="dialog" aria-modal="true" aria-label="App guide" aria-labelledby="guide-title" aria-describedby="guide-text">
      <p class="guide-step"></p><h2 id="guide-title"></h2><p id="guide-text"></p>
      <div class="guide-actions">
        <button class="guide-skip" type="button">Skip</button>
        <span class="guide-nav"><button class="guide-back" type="button">Back</button><button class="guide-next" type="button">Next</button></span>
      </div>
      <span class="guide-arrow" aria-hidden="true"></span>
    </div>`;
  document.body.append(layer);
  app.inert = true; // keyboard focus and screen readers stay inside the guide
  layer.querySelector(".guide-skip").onclick = finish;
  layer.querySelector(".guide-back").onclick = () => { index = Math.max(0, index - 1); render(); };
  layer.querySelector(".guide-next").onclick = () => {
    if (index === steps.length - 1) finish();
    else { index += 1; render(); }
  };
  document.addEventListener("keydown", onKey, true);
  window.addEventListener("resize", schedulePlace);
  appObserver = new MutationObserver(schedulePlace); // the page is redrawn when the tab changes
  appObserver.observe(app, {childList: true});
  render();
}

// Called after the Home screen is drawn: opens the guide once for accounts that have not seen it.
export function maybeStartGuide() {
  const id = session?.user?.id;
  if (!id || layer || hasSeen(id)) return;
  startGuide();
}
