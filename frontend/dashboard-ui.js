import {cultures} from "./cultures.js";
import {imageAsset} from "./image-assets.js";
import {pieceCost, unlocks} from "./progress.js";

export const tabs = [
  ["home","⌂","Home"], ["explore","⌕","Explore"], ["detect","◎","Detect"],
  ["challenge","♧","Challenge"], ["account","♙","Profile"],
];

export function nav(active) {
  return '<nav class="dash-nav" aria-label="Main navigation">' + tabs.map(([id,icon,label]) =>
    `<a href="#${id}" ${id === active ? 'aria-current="page"' : ""}><span aria-hidden="true">${icon}</span>${label}</a>`,
  ).join("") + "</nav>";
}

export function header() {
  return `<header class="dash-brand"><img src="${imageAsset("logo.png")}" alt="NUSAVERSE"></header>`;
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
