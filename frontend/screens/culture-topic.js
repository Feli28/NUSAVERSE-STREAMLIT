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
  const banner = imageAsset(bannerPath);
  return `<div class="dashboard topic-page">
    <div class="gallery-header"><a href="#culture/${culture.id}" aria-label="Back to Cultural Gallery">‹</a>${header()}</div>
    <span class="explore-tag">⌖ ${culture.name} Culture</span>
    <h1>${topic.label}</h1>
    <p class="topic-intro">${topic.intro}</p>
    ${banner.startsWith("data:") ? `<img class="topic-hero" src="${banner}" alt="">` : ""}
    <div class="topic-entries">${entries.map(([title, description, illustrations]) => `
      <article class="dash-card topic-entry">
        <h2>${escapeText(title)}</h2>
        <p>${formatDescription(description)}</p>
        ${illustrations.map(art => `<figure class="topic-illustration" hidden>
          <img data-topic-image="${art}" alt="${escapeText(title)} illustration" loading="lazy">
        </figure>`).join("")}
      </article>`).join("")}</div>
  </div>`;
}

export function mount(_go, {culture,topic}) {
  const images = [...app.querySelectorAll(".topic-illustration img[data-topic-image]")];
  if (images.length) {
    import(`../topic-images/${culture.id}.js`).then(({default: illustrations}) => {
      for (const image of images) {
        const source = illustrations[image.dataset.topicImage];
        if (!image.isConnected || !source) continue;
        image.src = source;
        image.closest("figure").hidden = false;
      }
    }).catch(error => console.error("Could not load culture illustrations", error));
  }
  saveProgress(progress => { progress.lastExplore = {id:culture.id,topic:topic.label}; });
}
