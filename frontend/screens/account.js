import {app, notify} from "../ui.js";
import {auth, getProfile} from "../session.js";
import {getProgress, score, unlocks} from "../progress.js";
import {header, nav} from "../dashboard-ui.js";

export function view() {
  const progress = getProgress();
  const points = score(progress);
  return `<div class="dashboard">${header()}<h1>Account</h1>
    <section class="dash-card"><h2 id="account-name"></h2><p>${points} poin · ${unlocks(points)}/16 keping puzzle · ${progress.badges.length}/7 badge</p>
      <button type="button" class="dash-button" id="account-signout">Log Out</button></section>${nav("account")}</div>`;
}

export function mount(go) {
  app.querySelector("#account-name").textContent = getProfile()?.username || "Explorer";
  app.querySelector("#account-signout").onclick = async () => {
    const {error} = await auth.signOut();
    if (error) notify(error.message,true);
    else go("signin");
  };
}
