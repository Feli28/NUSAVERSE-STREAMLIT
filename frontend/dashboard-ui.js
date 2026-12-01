import {imageAsset} from "./image-assets.js";
import {pieceCost, unlocks} from "./progress.js";

export const tabs = [
  ["home","⌂","Home"], ["explore","⌕","Explore"], ["detect","◎","Detect"],
  ["challenge","♧","Challenge"], ["account","♙","Account"],
];

export function nav(active) {
  return '<nav class="dash-nav" aria-label="Menu utama">' + tabs.map(([id,icon,label]) =>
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
  return count === 16 ? "Semua keping terbuka!" :
    `<strong>${pieceCost - points % pieceCost} poin lagi</strong> untuk membuka keping #${count + 1}`;
}

export function puzzleGrid(points, compact = false) {
  const opened = unlocks(points);

  return `<ol class="puzzle-grid ${compact ? "compact" : ""}" aria-label="${opened} dari 16 keping terbuka">${Array.from({length:16}, (_, index) =>
    `<li class="${index < opened ? "open" : "locked"}" aria-label="Keping ${index+1} ${index < opened ? "terbuka" : "terkunci"}">${index < opened
      ? `<img src="${imageAsset(`assets/puzzle/${String(index + 1).padStart(2,"0")}.webp`)}" alt="" width="240" height="240">`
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
    ${cultureArt(culture)}<strong>${culture.name}${compact ? "" : " Culture"}</strong>
    ${compact ? "" : '<span class="culture-arrow" aria-hidden="true">→</span>'}
  </a>`;
}
