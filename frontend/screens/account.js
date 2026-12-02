import {app, notify} from "../ui.js";
import {auth, getProfile, session} from "../session.js";
import {getProgress, maxPoints, score, unlocks} from "../progress.js";
import {header, nav, badgeCollection, puzzleGrid, target} from "../dashboard-ui.js";
import {imageAsset} from "../image-assets.js";

export function view() {
  const progress = getProgress();
  const points = score(progress);
  const pieces = unlocks(points);
  return `<div class="dashboard profile-page" style="--profile-art:url('${imageAsset("assets/profile-background.webp")}')">
    <div class="profile-cover">
      ${header()}
      <section class="profile-identity">
        <h1>Profile</h1><div class="profile-avatar" aria-hidden="true"></div>
        <h2 id="account-name"></h2><p id="account-email"></p>
      </section>
      <section class="dash-card profile-summary"><h2>Progresmu</h2>
        <dl class="profile-stats">
          <div><dt>🏅 Badge</dt><dd>${progress.badges.length}/7</dd></div>
          <div><dt>⭐ Poin</dt><dd>${points}/${maxPoints}</dd></div>
          <div><dt>🧩 Keping</dt><dd>${pieces}/16</dd></div>
        </dl>
        <progress max="${maxPoints}" value="${points}" aria-label="Progres poin"></progress>
      </section>
      <button type="button" class="dash-button" id="account-signout">Log Out</button>
    </div>
    <section class="dash-card"><h2>Koleksi Badge</h2>${badgeCollection(progress.badges)}</section>
    <section class="dash-card"><h2>Puzzle Budaya</h2>${puzzleGrid(points)}
      <p class="target">${target(points)}</p><a href="#puzzle">Lihat Puzzle →</a></section>
    ${nav("account")}</div>`;
}

export function mount(go) {
  const username = getProfile()?.username || "Explorer";
  app.querySelector("#account-name").textContent = username;
  app.querySelector("#account-email").textContent = session?.user.email ?? "";
  app.querySelector(".profile-avatar").textContent = username[0].toUpperCase();
  app.querySelector("#account-signout").onclick = async () => {
    const {error} = await auth.signOut();
    if (error) notify(error.message, true);
    else go("signin");
  };
}
