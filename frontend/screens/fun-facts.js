import {cultureFacts} from "../culture-facts.js";
import {cultureArt, header} from "../dashboard-ui.js";
import {saveProgress} from "../progress.js";

export function view({culture,index}) {
  const entries = cultureFacts[culture.id];
  const [title, description] = entries[index];
  return `<div class="dashboard facts-page">
    <div class="gallery-header"><a href="#culture/${culture.id}" aria-label="Back to Cultural Gallery">‹</a>${header()}</div>
    <h1>Did You Know?</h1>
    <p>${culture.name} Culture · Fact ${index + 1}/${entries.length}</p>
    <article class="dash-card featured-fact">
      ${cultureArt(culture)}
      <h2>${title}</h2><p>${description}</p>
    </article>
    <h2>Explore Other Facts</h2>
    <div class="fact-list">${entries.map(([name, text], item) => item === index ? "" : `
      <a class="dash-card fact-link" href="#facts/${culture.id}/${item}">
        <span><strong>${name}</strong><small>${text}</small></span>
        <span class="home-chevron" aria-hidden="true"></span>
      </a>`).join("")}</div>
  </div>`;
}

export function mount(_go, {culture}) {
  saveProgress(progress => { progress.lastExplore = {id:culture.id, topic:"Fun Facts"}; });
}
