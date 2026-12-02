import {app} from "../ui.js";
import {header} from "../dashboard-ui.js";
import {exploreContent} from "../explore-content.js";
import {imageAsset} from "../image-assets.js";
import {saveProgress} from "../progress.js";

function escapeText(text) {
  const entities = {"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;"};
  return text.replace(/[&<>"]/g, mark => entities[mark]);
}

function formatDescription(text) {
  return text.split("**").map((part, index) =>
    index % 2 === 0 ? escapeText(part) : `<strong>${escapeText(part)}</strong>`,
  ).join("");
}

export function view({culture,topic}) {
  const entries = exploreContent[culture.id][topic.id];
  const bannerPath = `assets/explore/${culture.id}/${topic.id}.webp`;
  const banner = entries.some(([, , art]) => art === bannerPath) ? "" : imageAsset(bannerPath);
  return `<div class="dashboard topic-page" data-topic-kind="${topic.id}">
    <div class="gallery-header"><a href="#culture/${culture.id}" aria-label="Back to Cultural Gallery">‹</a>${header()}</div>
    <span class="explore-tag">⌖ ${culture.name} Culture</span>
    <h1>${topic.label}</h1>
    <p class="topic-intro">${topic.intro}</p>
    ${banner.startsWith("data:") ? `<img class="topic-hero" src="${banner}" alt="">` : ""}
    <div class="topic-entries">${entries.map(([title, description, art]) => `
      <article class="dash-card topic-entry">
        <h2>${escapeText(title)}</h2>
        <p>${formatDescription(description)}</p>
        ${art ? `<figure class="topic-motion">
          <img src="${imageAsset(art)}" alt="${escapeText(title)} illustration" loading="lazy">
          <button type="button" aria-label="Play illustration animation for ${escapeText(title)}">▶ Play Animation</button>
        </figure>` : ""}
      </article>`).join("")}</div>
  </div>`;
}

export function mount(_go, {culture,topic}) {
  saveProgress(progress => { progress.lastExplore = {id:culture.id,topic:topic.label}; });
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  for (const figure of app.querySelectorAll(".topic-motion")) {
    const image = figure.querySelector("img");
    const button = figure.querySelector("button");
    let animation;
    image.addEventListener("error", () => { figure.hidden = true; }, {once:true});
    button.onclick = () => {
      animation?.cancel();
      const frames = reducedMotion.matches
        ? [{opacity:0.65},{opacity:1}]
        : [{transform:"none"},{transform:"var(--topic-motion, scale(1.07))"},{transform:"none"}];
      animation = image.animate(frames, {duration:reducedMotion.matches ? 230 : 850, easing:"ease-in-out"});
    };
  }
}
