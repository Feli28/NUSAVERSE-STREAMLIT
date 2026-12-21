import {app, notify} from "../ui.js";
import {auth, client, getProfile, session} from "../session.js";
import {getProgress, maxPoints, score, unlocks} from "../progress.js";
import {header, badgeCollection, puzzleGrid, target} from "../dashboard-ui.js";
import {imageAsset} from "../image-assets.js";
import {getLanguage, languages, setLanguage} from "../i18n.js";
import {startGuide} from "../guide.js";

export function view() {
  const progress = getProgress();
  const points = score(progress);
  const pieces = unlocks(points);
  return `<div class="dashboard profile-page" style="--profile-art:url('${imageAsset("assets/profile-background.webp")}')">
    <div class="profile-cover">
      <div class="profile-top">${header()}<button type="button" class="link" id="account-signout">Log Out</button></div>
      <section class="profile-identity">
        <h1>Profile</h1>
        <div class="profile-avatar"><span aria-hidden="true"></span><img alt="Profile photo" hidden></div>
        <h2 id="account-name" translate="no"></h2><p id="account-email" translate="no"></p>
        <button class="dash-button profile-photo-button" id="edit-profile-photo" type="button">Edit Photo</button>
        <input id="profile-photo-file" type="file" accept="image/jpeg,image/png,image/webp" hidden>
        <p class="profile-photo-status" role="status"></p>
      </section>
      <section class="dash-card profile-summary"><h2>Your Stats</h2>
        <dl class="profile-stats">
          <div><dt>🏅 Badge</dt><dd>${progress.badges.length}/7</dd></div>
          <div><dt>⭐ Points</dt><dd>${points}/${maxPoints}</dd></div>
          <div><dt>🧩 Pieces</dt><dd>${pieces}/16</dd></div>
        </dl>
        <progress max="${maxPoints}" value="${points}" aria-label="Points progress"></progress>
      </section>
      ${getProfile()?.role === "admin" ? '<a class="dash-button admin-profile-link" href="#admin">Admin Dashboard →</a>' : ""}
      <button class="dash-button language-button" id="language-button" type="button" aria-haspopup="dialog">🌐 Language · ${languages.find(([code]) => code === getLanguage())[1]}</button>
      <button class="dash-button guide-button" id="guide-button" type="button">❓ App Guide</button>
    </div>
    <section class="dash-card"><h2>Badge Collection</h2>${badgeCollection(progress.badges)}</section>
    <section class="dash-card"><h2>Culture Puzzle</h2>${puzzleGrid(points)}
      <p class="target">${target(points)}</p><a href="#puzzle">View Puzzle →</a></section>
    <dialog class="admin-confirm language-dialog" aria-labelledby="language-title">
      <form method="dialog"><h2 id="language-title">Choose language</h2>
      ${languages.map(([code, name]) => `<button class="dash-button language-option" value="${code}" translate="no" ${code === getLanguage() ? 'aria-current="true"' : ""}>${name}${code === getLanguage() ? " ✓" : ""}</button>`).join("")}
      <button class="link" value="cancel" autofocus>Cancel</button></form>
    </dialog>
    </div>`;
}

const photoTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

async function makeAvatar(file) {
  const source = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = source;
    await image.decode();
    const {naturalWidth:width, naturalHeight:height} = image;
    const size = Math.min(width, height);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 384;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff4ea";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, (width-size)/2, (height-size)/2, size, size, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Could not prepare the photo.")), "image/jpeg", .87);
    });
  } finally {
    URL.revokeObjectURL(source);
  }
}

export function mount(go) {
  const username = getProfile()?.username || "Explorer";
  const path = `${session.user.id}/avatar.jpg`;
  const bucket = client.storage.from("nusaverse-avatars");
  const image = app.querySelector(".profile-avatar img");
  const initial = app.querySelector(".profile-avatar span");
  const input = app.querySelector("#profile-photo-file");
  const edit = app.querySelector("#edit-profile-photo");
  const status = app.querySelector(".profile-photo-status");
  let displayUrl;
  let saved = false;

  function showPhoto(blob) {
    if (!image.isConnected) return;
    if (displayUrl) URL.revokeObjectURL(displayUrl);
    displayUrl = image.src = URL.createObjectURL(blob);
    image.hidden = false;
    initial.hidden = true;
  }

  app.querySelector("#account-name").textContent = username;
  app.querySelector("#account-email").textContent = session?.user.email ?? "";
  initial.textContent = username[0].toUpperCase();
  void bucket.download(path).then(({data,error}) => {
    if (!saved && !error && data) showPhoto(data);
  }).catch(() => {});

  edit.onclick = () => input.click();
  input.onchange = async () => {
    const file = input.files[0];
    input.value = "";
    if (!file || edit.disabled) return;
    if (!photoTypes.has(file.type) || file.size > 5 * 1024 * 1024) {
      status.textContent = "Choose a JPG, PNG, or WebP photo up to 5 MB.";
      return;
    }
    edit.disabled = true;
    status.textContent = "Saving photo…";
    try {
      const avatar = await makeAvatar(file);
      if (!image.isConnected) return;
      const {error} = await bucket.upload(path, avatar, {upsert:true, contentType:"image/jpeg", cacheControl:"0"});
      if (error) throw error;
      saved = true;
      showPhoto(avatar);
      status.textContent = "Profile photo updated.";
    } catch {
      status.textContent = "Could not save the photo. Try another file or try again later.";
    } finally {
      edit.disabled = false;
    }
  };

  app.querySelector("#guide-button").onclick = startGuide;
  const languageDialog = app.querySelector(".language-dialog");
  app.querySelector("#language-button").onclick = () => {
    languageDialog.returnValue = "";
    languageDialog.showModal();
  };
  languageDialog.addEventListener("close", () => {
    const choice = languageDialog.returnValue;
    if (choice && choice !== "cancel") setLanguage(choice); // screens are rebuilt in the new language
  });

  app.querySelector("#account-signout").onclick = async () => {
    const {error} = await auth.signOut();
    if (error) notify(error.message, true);
    else go("signin");
  };
  return () => { if (displayUrl) URL.revokeObjectURL(displayUrl); };
}
