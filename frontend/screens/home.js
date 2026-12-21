import {imageAsset} from "../image-assets.js";
import {quizzes} from "../challenge-questions.js";
import {modes} from "./challenge.js";
import {config} from "../config.js";
import {app, notify} from "../ui.js";
import {auth, client, getProfile} from "../session.js";
import {cultures, traditionalMusic} from "../cultures.js";
import {galleryTopics} from "../explore-content.js";
import {getProgress, maxPoints, score, unlocks} from "../progress.js";
import {cultureLink, header, puzzleGrid, target} from "../dashboard-ui.js";

// A round is complete when all of its questions have been answered correctly (8 rounds per game).
function completedRounds(id, progress) {
  const {size} = modes[id];
  const answered = new Set(progress.answered[id]);
  return Array.from({length: 8}, (_, round) => quizzes[id].slice(round * size, (round + 1) * size))
    .filter(questions => questions.every(question => answered.has(question.id))).length;
}

const rewards = {quick: 10, picture: 25};

const culturesPerSlide = 3;

export function view() {
  const progress = getProgress();
  const points = score(progress);
  const lastExplore = cultures.find(item => item.id === progress.lastExplore?.id);
  const topicIndex = lastExplore?.entries.findIndex(([name]) => name === progress.lastExplore.topic) ?? -1;
  const exploreTopics = ["Traditional Dance", "Traditional Attire", "", "Traditional Food"];
  const music = lastExplore ? traditionalMusic[lastExplore.id] : null;
  const savedTopic = progress.lastExplore?.topic;
  const lastTopic = exploreTopics[topicIndex] ?? (savedTopic === "Fun Facts" ? savedTopic
    : music && savedTopic === music[0] ? "Traditional Music" : "");
  const topic = galleryTopics.find(item => item.label === savedTopic || item.label === lastTopic);
  const lastExploreRoute = topic ? `culture-topic/${lastExplore.id}/${topic.id}`
    : `${savedTopic === "Fun Facts" ? "facts" : "culture"}/${lastExplore?.id}`;
  const last = progress.lastChallenge;
  const mode = last && Object.hasOwn(modes, last.mode) ? modes[last.mode] : null;
  const answered = mode ? progress.answered[last.mode] : [];
  const index = mode ? quizzes[last.mode].findIndex(question => !answered.includes(question.id)) : -1;
  const round = index < 0 ? 0 : Math.floor(index / mode.size) + 1;
  const next = round ? `Round ${round}/8 · ${mode.unit} ${index % mode.size + 1}/${mode.size}` : "All rounds completed";
  return `<div class="dashboard home-page">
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
    <section class="dash-card home-challenge">
      <h2><a class="home-chevron-link" href="#challenge">🎮 Challenge <span class="home-chevron" aria-hidden="true"></span></a></h2>
      <p class="home-challenge-intro">Answer quizzes to earn points. Every 50 points unlocks a puzzle piece.</p>
      ${Object.entries(modes).map(([id, config]) => `<a class="home-challenge-row" href="#challenge/${id}">
        ${id === "picture" ? `<img src="${imageAsset(quizzes.picture[0].visual)}" alt="">` : '<span class="home-activity-icon" aria-hidden="true">📋</span>'}
        <span><strong>${config.label}</strong><small>${completedRounds(id, progress)} of 8 rounds completed</small>
          <small class="home-challenge-reward">+${rewards[id]} points per correct answer</small></span>
        <span class="challenge-play">Play →</span>
      </a>`).join("")}
    </section>
    <section class="dash-card">
      <h2>🏆 Your Progress</h2>
      <div class="points-layout"><div class="points-ring" style="--progress:${points / maxPoints * 100}%">
        <div>⭐<br><strong>${points} / ${maxPoints}</strong><br>Points</div></div>
        <div><p class="target"><strong>Next Target</strong><br>${target(points)}</p>
          <a href="#achievements">View Detail →</a></div></div>
    </section>
    <section class="dash-card home-activity">
      <div><h2>💡 Last Explore</h2>
        ${lastExplore ? `<a class="home-activity-row" href="#${lastExploreRoute}">
          <img src="${imageAsset(`assets/cultures/${lastExplore.id}.webp`)}" alt="">
          <span><strong>${lastExplore.name === "Chinese" ? "Chinese Indonesian" : lastExplore.name}</strong>
            <small>${topic?.label || lastTopic || "Cultural Gallery"}</small></span>
          <span class="home-chevron" aria-hidden="true"></span>
        </a>${progress.badges.includes(lastExplore.id) ? '<p class="home-activity-note">✓ Badge earned</p>' : ""}`
        : '<p class="home-activity-note">No cultures explored yet.</p><a class="home-chevron-link" href="#explore">Start Exploring <span class="home-chevron" aria-hidden="true"></span></a>'}</div>
      <div><h2>⚡ Continue Your Journey</h2>
        <a class="home-activity-row" href="#challenge${round ? `/${last.mode}/${round}` : ""}">
          ${last?.mode === "picture" ? `<img src="${imageAsset(quizzes.picture[0].visual)}" alt="">` : '<span class="home-activity-icon" aria-hidden="true">📋</span>'}
          <span><strong>${mode?.label ?? "Challenge"}</strong><small>${mode ? next : "Play a quiz to earn points"}</small></span>
          <span class="home-chevron" aria-hidden="true"></span>
        </a>
        <a class="home-weekly-link" id="home-weekly-link" href="#leaderboard">
          <strong>Leaderboard</strong>
          <small id="home-weekly-summary" hidden></small>
        </a>
      </div>
    </section>
    <section class="dash-card"><h2><a class="home-chevron-link" href="#explore">Explore Nusa <span class="home-chevron" aria-hidden="true"></span></a></h2>
      <div class="dash-carousel shortcuts" id="home-culture-carousel" aria-label="Culture shortcuts" tabindex="0">${cultures.map(item => cultureLink(item, true)).join("")}</div>
      <div class="carousel-dots" role="group" aria-label="Culture carousel pages">${Array.from({length:Math.ceil(cultures.length / culturesPerSlide)}, (_, index) =>
        `<button type="button" aria-label="Show culture page ${index + 1}" aria-controls="home-culture-carousel" ${index === 0 ? 'aria-current="true"' : ""}></button>`,
      ).join("")}</div>
    </section></div>`;
}

export function mount(go) {
  const controller = new AbortController();
  const rankLink = app.querySelector("#home-weekly-link");
  const rankSummary = app.querySelector("#home-weekly-summary");

  async function loadWeeklyRank() {
    try {
      const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]);
      const {data, error} = await client.rpc("weekly_leaderboard").abortSignal(signal);
      if (error || controller.signal.aborted || !data) return;
      rankSummary.textContent = data.me
        ? `#${data.me.rank} this week · ${data.me.points} pts`
        : "Play Challenge to get ranked →";
      if (!data.me) rankLink.href = "#challenge";
      rankSummary.hidden = false;
    } catch {
      // Keep the leaderboard link available when the request is offline.
    }
  }

  void loadWeeklyRank();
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
  const carousel = app.querySelector("#home-culture-carousel");
  const dots = [...app.querySelectorAll(".carousel-dots button")];
  const positionFor = index => {
    const card = carousel.children[index * culturesPerSlide];
    const offset = card.getBoundingClientRect().left - carousel.getBoundingClientRect().left + carousel.scrollLeft;
    return Math.max(0, Math.min(offset, carousel.scrollWidth - carousel.clientWidth));
  };
  dots.forEach((dot, index) => {
    dot.onclick = () => carousel.scrollTo({
      left:positionFor(index),
      behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  });
  carousel.addEventListener("scroll", () => {
    const current = dots.reduce((closest, _, index) =>
      Math.abs(positionFor(index) - carousel.scrollLeft) < Math.abs(positionFor(closest) - carousel.scrollLeft) ? index : closest, 0);
    dots.forEach((dot, index) => {
      if (index === current) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
  }, {passive:true});
  app.querySelector(".hero-logout").onclick = async () => {
    const {error} = await auth.signOut();
    if (error) notify(error.message, true);
    else go("signin");
  };
  return () => controller.abort();
}
