import {cultures} from "../cultures.js";
import {getProgress, saveProgress} from "../progress.js";
import {badgeCollection, cultureArt, cultureLink, header} from "../dashboard-ui.js";
import {imageAsset} from "../image-assets.js";
import {galleryTopics} from "../explore-content.js";
import {mountOriginMap, originSection} from "../origin-map.js";

export function view() {
  const {badges} = getProgress();
  return `<div class="dashboard explore-page">${header()}<p class="explore-tag">⌖ Nusa Explore</p>
    <h1>Discover Indonesian Cultures</h1><p>Learn about the diverse cultures, traditions, and heritage across Indonesia!</p>
    <div class="culture-list" aria-label="Cultures" tabindex="0">${cultures.map(item => cultureLink(item)).join("")}</div>
    <section class="dash-card badge-card"><h2><a class="badge-collection-link" href="#badges" aria-label="View all cultural badges">Cultural Badges <span class="home-chevron" aria-hidden="true"></span></a></h2>${badgeCollection(badges)}</section></div>`;
}

function galleryImage(culture, topic) {
  const path = `assets/explore/${culture.id}/${topic}.webp`;
  const source = imageAsset(path);
  return source.startsWith("data:") ? source : null;
}

export const detail = {
  view(culture) {
    const banner = galleryImage(culture, "banner");
    const name = culture.id === "chinese" ? "Chinese Indonesian" : culture.name;
    return `<div class="dashboard gallery-page">
      <div class="gallery-header"><a href="#explore" aria-label="Back to Explore">‹</a>${header()}</div>
      <div class="gallery-banner">
        ${banner ? `<img src="${banner}" alt="">` : cultureArt(culture)}
        <span>📍 ${name}</span>
      </div>
      <h1>Explore ${name} Culture</h1>
      <p>Discover traditional dance, music, attire, and food.</p>
      ${originSection(culture)}
      <div class="gallery-shortcuts">
        <a class="dash-card" href="#facts/${culture.id}"><span aria-hidden="true">💡</span><strong>Fun Facts</strong><span class="home-chevron" aria-hidden="true"></span></a>
        <a class="dash-card" href="#mini-quiz/${culture.id}" aria-describedby="mini-quiz-reward"><span aria-hidden="true">🏅</span><strong>Mini Quiz</strong><span class="home-chevron" aria-hidden="true"></span></a>
      </div>
      <p class="reward-hint" id="mini-quiz-reward">Answer all four Mini Quiz questions correctly to earn this culture’s badge.</p>
      <div class="gallery-topics">${galleryTopics.map(({id,label,icon}) => {
        const art = galleryImage(culture, id);
        return `<a class="gallery-topic" href="#culture-topic/${culture.id}/${id}">
          ${art ? `<img src="${art}" alt="">` : `<span class="gallery-placeholder" aria-hidden="true">${icon}</span>`}
          <strong>${label}</strong><span class="gallery-arrow" aria-hidden="true"></span>
        </a>`;
      }).join("")}</div>
    </div>`;
  },
  mount(_go, culture) {
    const previous = getProgress().lastExplore;
    saveProgress(progress => {
      if (previous?.id !== culture.id) progress.lastExplore = {id:culture.id, topic:null};
    });
    return mountOriginMap(culture.id);
  },
};
