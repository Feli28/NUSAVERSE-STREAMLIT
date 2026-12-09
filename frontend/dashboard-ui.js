import {cultures} from "./cultures.js";
import {imageAsset} from "./image-assets.js";
import {logoSrc} from "./logo-asset.js";
import {pieceCost, unlocks} from "./progress.js";

const controllerIcon = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none"
  stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
  <path d="M8 6.5h8c2.3 0 3.7 1.8 4.3 4l1.1 4.2c.8 3.1-1.8 4.7-3.8 2.7l-2.2-2.2H8.6l-2.2 2.2c-2 2-4.6.4-3.8-2.7l1.1-4.2c.6-2.2 2-4 4.3-4Z"/>
  <path d="M7.5 9.5v4m-2-2h4"/>
  <circle cx="16" cy="10.3" r=".9" fill="currentColor" stroke="none"/>
  <circle cx="18" cy="12.3" r=".9" fill="currentColor" stroke="none"/>
</svg>`;

const profileIcon = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none"
  stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="12" cy="7.5" r="3.3"/>
  <path d="M5 20v-1.5a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5V20"/>
</svg>`;

export const tabs = [
  ["home","⌂","Home"], ["explore","⌕","Explore"], ["detect","◎","Detect"],
  ["challenge",controllerIcon,"Challenge"], ["account",profileIcon,"Profile"],
];

export function nav(active) {
  return '<nav class="dash-nav" aria-label="Main navigation">' + tabs.map(([id,icon,label]) =>
    `<a href="#${id}" ${id === active ? 'aria-current="page"' : ""}><span aria-hidden="true">${icon}</span>${label}</a>`,
  ).join("") + "</nav>";
}

export function header() {
  return `<header class="dash-brand"><img src="${logoSrc}" alt="NUSAQUEST"></header>`;
}

export function pointsLabel(points) {
  return `<span class="points-pill">⭐ ${points}</span>`;
}

export function target(points) {
  const count = unlocks(points);
  return count === 16 ? "All pieces unlocked!" :
    `<strong>${pieceCost - points % pieceCost} more points</strong> to unlock piece #${count + 1}`;
}

export function puzzleGrid(points, compact = false) {
  const opened = unlocks(points);

  return `<ol class="puzzle-grid ${compact ? "compact" : ""}" aria-label="${opened} of 16 pieces unlocked">${Array.from({length:16}, (_, index) =>
    `<li class="${index < opened ? "open" : "locked"}" aria-label="Piece ${index+1} ${index < opened ? "unlocked" : "locked"}">${index < opened
      ? `<img src="${imageAsset(`assets/puzzle/${String(index + 1).padStart(2,"0")}.${index === 15 ? "png" : "webp"}`)}" alt="" width="240" height="240">`
      : '<span aria-hidden="true">🔒</span>'}</li>`,
  ).join("")}</ol>`;
}

export function cultureArt(culture) {
  return `<div class="culture-art ${culture.color}">
    <img src="${imageAsset(`assets/cultures/${culture.id}.webp`)}" alt="" loading="lazy">
  </div>`;
}

export function cultureLink(culture, compact = false) {
  return `<a class="culture-card ${compact ? "shortcut" : ""}" href="#culture/${culture.id}">
    ${cultureArt(culture)}
    ${compact ? `<strong>${culture.name}</strong>` : `<div class="culture-card-label">
      <strong>${culture.name} Culture</strong><span class="culture-arrow" aria-hidden="true"></span>
    </div>`}
  </a>`;
}

export function badgeArt(culture, earned) {
  const toraja = culture.id === "toraja";
  const torajaPng = toraja ? imageAsset("assets/badges/toraja.png") : "";
  const source = torajaPng.startsWith("data:")
    ? torajaPng
    : imageAsset(`assets/badges/${culture.id}.webp`);
  const fallback = toraja && !source.startsWith("data:");
  return `<div class="badge-art" aria-hidden="true">
    <img src="${fallback ? imageAsset("assets/puzzle/15.webp") : source}" alt="" loading="lazy">
    ${fallback ? '<span class="badge-name">Toraja</span>' : ""}
    ${earned ? "" : '<span class="badge-lock">🔒</span>'}
  </div>`;
}

export function badgeCollection(badges) {
  return `<div class="dash-carousel badges" aria-label="Cultural badges" tabindex="0">${cultures.map(culture => {
    const earned = badges.includes(culture.id);
    return `<a class="badge ${earned ? "earned" : ""}" href="#culture/${culture.id}" aria-label="${culture.name}, ${earned ? "badge earned" : "badge locked"}">${badgeArt(culture, earned)}</a>`;
  }).join("")}</div>`;
}
