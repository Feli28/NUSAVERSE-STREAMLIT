import {app} from "../ui.js";
import {cultures, traditionalMusic} from "../cultures.js";
import {getProgress, saveProgress} from "../progress.js";
import {badgeCollection, cultureArt, cultureLink, header} from "../dashboard-ui.js";
import {imageAsset} from "../image-assets.js";

export function view() {
  const {badges} = getProgress();
  return `<div class="dashboard explore-page">${header()}<p class="explore-tag">⌖ Nusa Explore</p>
    <h1>Discover Indonesian Cultures</h1><p>Learn about the diverse cultures, traditions, and heritage across Indonesia!</p>
    <div class="culture-list" aria-label="Cultures" tabindex="0">${cultures.map(item => cultureLink(item)).join("")}</div>
    <section class="dash-card badge-card"><h2><a class="badge-collection-link" href="#badges" aria-label="View all cultural badges">Cultural Badges <span class="home-chevron" aria-hidden="true"></span></a></h2>${badgeCollection(badges)}</section></div>`;
}

const galleryTopics = [
  {id:"dance",label:"Traditional Dance",icon:"💃",entry:0},
  {id:"music",label:"Traditional Music",icon:"♫"},
  {id:"attire",label:"Traditional Attire",icon:"🧵",entry:1},
  {id:"food",label:"Traditional Food",icon:"🍲",entry:3},
];

function galleryImage(culture, topic) {
  const path = `assets/explore/${culture.id}/${topic}.webp`;
  const source = imageAsset(path);
  return source.startsWith("data:") ? source : null;
}

export const detail = {
  view(culture) {
    const banner = galleryImage(culture, "banner");
    const [building, description] = culture.entries[2];
    return `<div class="dashboard gallery-page">
      <div class="gallery-header"><a href="#explore" aria-label="Back to Explore">‹</a>${header()}</div>
      <div class="gallery-banner">
        ${banner ? `<img src="${banner}" alt="">` : cultureArt(culture)}
        <span>📍 ${culture.name} Culture</span>
      </div>
      <h1>Cultural Gallery</h1>
      <p>Explore the arts and traditions of the ${culture.name} community.</p>
      <div class="gallery-topics">${galleryTopics.map(({id,label,icon,entry}) => {
        const [name,text] = entry === undefined ? traditionalMusic[culture.id] : culture.entries[entry];
        const art = galleryImage(culture, id);
        return `<details class="gallery-topic" data-topic="${name}">
          <summary>${art ? `<img src="${art}" alt="">` : `<span class="gallery-placeholder" aria-hidden="true">${icon}</span>`}
            <strong>${label}</strong><span class="gallery-arrow" aria-hidden="true"></span>
          </summary>
          <div class="gallery-description"><h2>${name}</h2><p>${text}</p></div>
        </details>`;
      }).join("")}</div>
      <section class="dash-card"><h2><a class="badge-collection-link" href="#facts/${culture.id}">💡 Fun Facts <span class="home-chevron" aria-hidden="true"></span></a></h2>
        <p>Discover more about ${culture.name} culture.</p></section>
      <details class="dash-card topic architecture-topic" data-topic="${building}"><summary>Traditional Architecture</summary><p><strong>${building}</strong></p><p>${description}</p></details>
      <section class="dash-card"><h2>Mini Quiz</h2><p>Answer all four questions to earn a culture badge.</p>
        <a class="dash-button" href="#mini-quiz/${culture.id}">Start Mini Quiz →</a></section></div>`;
  },
  mount(_go, culture) {
    const previous = getProgress().lastExplore;
    saveProgress(progress => {
      if (previous?.id !== culture.id) progress.lastExplore = {id:culture.id, topic:null};
    });
    for (const entry of app.querySelectorAll("details[data-topic]")) {
      entry.addEventListener("toggle", () => {
        if (!entry.open || !entry.isConnected) return;
        saveProgress(progress => {
          progress.lastExplore = {id:culture.id, topic:entry.dataset.topic};
        });
      });
    }
  },
};
