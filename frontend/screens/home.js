import {quizzes} from "../challenge-questions.js";
import {modes} from "./challenge.js";
import {config} from "../config.js";
import {app, notify} from "../ui.js";
import {auth, getProfile} from "../session.js";
import {cultures} from "../cultures.js";
import {getProgress, maxPoints, score, unlocks} from "../progress.js";
import {cultureLink, header, nav, puzzleGrid, target} from "../dashboard-ui.js";

export function view() {
  const progress = getProgress();
  const points = score(progress);
  const lastExplore = cultures.find(item => item.id === progress.lastExplore?.id);
  const last = progress.lastChallenge;
  const mode = last && Object.hasOwn(modes, last.mode) ? modes[last.mode] : null;
  const answered = mode ? progress.answered[last.mode] : [];
  const index = mode ? quizzes[last.mode].findIndex(question => !answered.includes(question.id)) : -1;
  const round = index < 0 ? 0 : Math.floor(index / mode.size) + 1;
  const next = round ? `Round ${round}/8 · ${mode.unit} ${index % mode.size + 1}/${mode.size}` : "8/8 round selesai";
  return `<div class="dashboard">
    <section class="home-hero">${header()}<button class="link hero-logout" type="button">Log Out</button>
      <strong id="home-greeting">Hi!</strong><p>Ready to explore Indonesia?</p>
      <span class="hero-art" aria-hidden="true">⛰️ ☀️</span>
    </section>
    <section class="dash-card">
      <h2>🧩 Your Culture Puzzle</h2>
      <div class="home-puzzle">${puzzleGrid(points, true)}
        <div><strong>${unlocks(points)} / 16</strong><div>Puzzle Pieces</div>
          <p class="target">${target(points)}</p><a class="dash-button" href="#puzzle">View Puzzle →</a></div>
      </div>
    </section>
    <section class="dash-card">
      <h2>🏆 Your Progress</h2>
      <div class="points-layout"><div class="points-ring" style="--progress:${points / maxPoints * 100}%">
        <div>⭐<br><strong>${points} / ${maxPoints}</strong><br>Points</div></div>
        <div><p class="target"><strong>Next Target</strong><br>${target(points)}</p>
          <a href="#puzzle">View Detail →</a></div></div>
    </section>
    <section class="dash-card home-activity">
      <div><h2>💡 Last Explore</h2>
        ${lastExplore ? `<a href="#culture/${lastExplore.id}"><strong>${lastExplore.name}</strong> →</a><p class="dash-small" id="last-topic"></p>`
          : '<p class="dash-small">Belum ada budaya yang dibuka.</p><a href="#explore">Mulai Explore →</a>'}</div>
      <div><h2>⚡ Continue Your Journey</h2>
        ${mode ? `<strong>${mode.label}</strong><p class="dash-small">${next}</p>` : '<p class="dash-small">Belum ada aktivitas Challenge.</p>'}
        <a class="dash-button" href="#challenge${round ? `/${last.mode}/${round}` : ""}">${round ? "Lanjutkan" : "Play Challenge"} →</a></div>
    </section>
    <section class="dash-card"><h2><a href="#explore">Explore Nusa →</a></h2>
      <div class="dash-carousel shortcuts" aria-label="Pintasan budaya" tabindex="0">${cultures.map(item => cultureLink(item, true)).join("")}</div>
    </section>${nav("home")}</div>`;
}

export function mount(go) {
  app.querySelector("#home-greeting").textContent = `Hi, ${getProfile()?.username || "Explorer"}!`;
  if (config.homeBannerUrl) {
    const banner = new Image();
    banner.className = "home-banner";
    banner.alt = "";
    banner.onload = () => {
      const hero = app.querySelector(".home-hero");
      if (!hero?.isConnected) return;
      hero.prepend(banner);
      hero.classList.add("has-banner");
    };
    banner.src = config.homeBannerUrl;
  }
  const topic = app.querySelector("#last-topic");
  if (topic) topic.textContent = getProgress().lastExplore?.topic || "Explore Nusa";
  app.querySelector(".hero-logout").onclick = async () => {
    const {error} = await auth.signOut();
    if (error) notify(error.message, true);
    else go("signin");
  };
}
