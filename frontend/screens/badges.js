import {app} from "../ui.js";
import {cultures} from "../cultures.js";
import {getProgress} from "../progress.js";
import {badgeArt, header} from "../dashboard-ui.js";

export function view() {
  const total = cultures.length;
  const earned = new Set(getProgress().badges);
  const count = cultures.filter(culture => earned.has(culture.id)).length;
  const filters = [["all", "All", total], ["earned", "Accumulated", count], ["locked", "Locked", total - count]];

  return `<div class="dashboard badge-page">
    <div class="gallery-header"><a href="#explore" aria-label="Back to Explore">‹</a>${header()}</div>
    <span class="badge-eyebrow">Cultural Badge Collection</span>
    <h1>Badge – Cultural Achievement</h1>
    <p>Explore a culture and complete its mini quiz to earn a badge.</p>
    <section class="dash-card badge-summary">
      <h2>Total Cultural Achievement</h2>
      <strong>${count}/${total} Accumulated Badges</strong>
      <progress max="${total}" value="${count}" aria-label="Accumulated badges"></progress>
      <small>NusaQuest has ${total} cultural badges.</small>
    </section>
    <div class="badge-filters" role="group" aria-label="Filter cultural badges">${filters.map(([id, label, size]) =>
      `<button type="button" data-badge-filter="${id}" aria-pressed="${id === "all"}" aria-controls="badge-grid">${label} (${size})</button>`,
    ).join("")}</div>
    <div id="badge-grid" class="badge-grid">${cultures.map(culture => {
      const unlocked = earned.has(culture.id);
      return `<a class="badge badge-tile ${unlocked ? "earned" : ""}" data-badge-state="${unlocked ? "earned" : "locked"}" href="#culture/${culture.id}">
        <strong>${culture.name}</strong>${badgeArt(culture, unlocked)}
        <span class="badge-state">${unlocked ? "✓ Accumulated" : "Locked"}</span>
      </a>`;
    }).join("")}</div>
    <p class="badge-empty" role="status" hidden></p>
  </div>`;
}

export function mount() {
  const filters = [...app.querySelectorAll("[data-badge-filter]")];
  const tiles = [...app.querySelectorAll("[data-badge-state]")];
  const empty = app.querySelector(".badge-empty");
  for (const button of filters) {
    button.onclick = () => {
      const filter = button.dataset.badgeFilter;
      for (const item of filters) item.setAttribute("aria-pressed", String(item === button));
      for (const tile of tiles) tile.hidden = filter !== "all" && tile.dataset.badgeState !== filter;
      empty.hidden = tiles.some(tile => !tile.hidden);
      empty.textContent = empty.hidden ? "" : filter === "earned" ? "No badges accumulated yet." : "All cultural badges are unlocked.";
    };
  }
}
