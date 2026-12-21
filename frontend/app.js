import {pauseProgress, prepareProgress, progressStatus} from "./progress.js";
import {app, notify} from "./ui.js";
import {accountLanding, checkingAuth, configError, getProfile, hasActiveProfile, initializeSession, recovery, takeAuthMessage, takeCallbackError} from "./session.js";
import {cultures} from "./cultures.js";
import {startTranslation} from "./i18n.js";
import {maybeStartGuide} from "./guide.js";
import {nav} from "./dashboard-ui.js";
import * as welcome from "./screens/welcome.js";
import * as signin from "./screens/signin.js";
import * as signup from "./screens/signup.js";
import * as verify from "./screens/verify.js";
import * as forgot from "./screens/forgot.js";
import * as newPassword from "./screens/new-password.js";
import * as detect from "./screens/detect.js";
import * as home from "./screens/home.js";
import * as puzzle from "./screens/puzzle.js";
import * as explore from "./screens/explore.js";
import * as challenge from "./screens/challenge.js";
import * as leaderboard from "./screens/leaderboard.js";
import * as account from "./screens/account.js";
import * as badges from "./screens/badges.js";
import * as achievements from "./screens/achievements.js";
import * as funFacts from "./screens/fun-facts.js";
import * as miniQuiz from "./screens/mini-quiz.js";
import {cultureFacts} from "./culture-facts.js";
import {galleryTopics} from "./explore-content.js";
import * as cultureTopic from "./screens/culture-topic.js";
import * as admin from "./screens/admin.js";

const publicScreens = {signin, signup, verify, forgot, "new-password":newPassword};
const privateScreens = {admin, home, puzzle, achievements, explore, culture:explore.detail, "culture-topic":cultureTopic, facts:funFacts, "mini-quiz":miniQuiz, badges, challenge, leaderboard, account, detect};
let cleanup = () => {};
let loadingProgress;

function go(route) {
  if (location.hash === "#" + route) render();
  else location.hash = route;
}

function render() {
  cleanup();
  cleanup = () => {};
  const [route, parameter, round, ...extra] = location.hash.slice(1).split("/");
  if (checkingAuth) {
    app.textContent = "Checking your session…";
    return;
  }
  const privateRoute = Object.hasOwn(privateScreens, route);
  if (!privateRoute && !hasActiveProfile()) pauseProgress();
  if (recovery && route !== "new-password") return go("new-password");
  const active = hasActiveProfile();
  if (!recovery && active && !privateRoute) return go(accountLanding());
  if (privateRoute && !active) return go("signin");

  if (route === "admin" && getProfile()?.role !== "admin") return go("home");

  if (privateRoute && route !== "admin") {
    const pending = prepareProgress();
    if (pending) {
      app.textContent = "Loading your progress…";
      if (loadingProgress !== pending) {
        loadingProgress = pending;
        void pending.finally(() => {
          if (loadingProgress === pending) {
            loadingProgress = null;
            render();
          }
        });
      }
      return;
    }
  }

  const cultureRoute = ["culture", "culture-topic", "facts", "mini-quiz"].includes(route);
  const culture = cultureRoute && cultures.find(item => item.id === parameter);
  if (cultureRoute && !culture) return go("explore");
  const topic = route === "culture-topic" && galleryTopics.find(item => item.id === round);
  if (route === "culture-topic" && (!topic || extra.length)) return go(`culture/${culture.id}`);
  const factIndex = round === undefined ? 0 : Number(round);
  if (route === "facts" && (extra.length || (round !== undefined && !/^\d+$/.test(round)) ||
      factIndex >= cultureFacts[culture.id].length)) return go(`facts/${culture.id}`);

  if (route === "challenge" && (extra.length ||
      (parameter && !Object.hasOwn(challenge.modes, parameter)) ||
      (round !== undefined && (!parameter || round !== "lanjut" && !/^[1-8]$/.test(round))))) return go("challenge");
  const screen = privateRoute ? privateScreens[route] : Object.hasOwn(publicScreens,route) ? publicScreens[route] : welcome;
  const argument = route === "facts" ? {culture, index:factIndex}
    : route === "culture-topic" ? {culture, topic}
    : cultureRoute ? culture
    : route === "challenge" ? {mode:parameter, round:round === "lanjut" ? round : Number(round)}
    : parameter;
  app.classList.toggle("dashboard-shell",privateRoute);
  const previousContent = app.querySelector(".dash-content");
  const galleryKey = route === "culture" || route === "facts" ? culture.id : "";
  const sameGallery = galleryKey && previousContent?.dataset.gallery === galleryKey;
  const scrollTop = sameGallery ? previousContent.scrollTop : 0;
  const returningFromFacts = sameGallery && route === "culture" && previousContent.querySelector(".fact-book");
  if (route === "facts") argument.fromGallery = Boolean(sameGallery && !previousContent.querySelector(".fact-book"));
  const screenContent = screen.view?.(argument) ?? screen.html;
  const notice = '<div class="notice" role="status" aria-live="polite"></div>';
  const activeTab = {culture:"explore", "culture-topic":"explore", facts:"explore", "mini-quiz":"explore", badges:"explore", puzzle:"home", achievements:"home", leaderboard:"challenge"}[route] ?? route;
  app.innerHTML = privateRoute
    ? `<div class="dash-content" tabindex="0" aria-label="Page content">${screenContent}</div>
      <div class="dash-notices">${notice}<div id="progress-sync" class="notice" role="status" hidden></div></div>${route === "admin" ? "" : nav(activeTab)}`
    : screenContent + notice;
  const content = app.querySelector(".dash-content");
  if (galleryKey) {
    content.dataset.gallery = galleryKey;
    content.scrollTop = scrollTop;
    if (returningFromFacts) content.querySelector('a[href^="#facts/"]').focus({preventScroll:true});
  }
  showProgressStatus();
  if (configError && screen !== welcome) notify(configError,true);
  if (route === "signin" || route === "home" || route === "admin") {
    const {message,isError} = takeAuthMessage();
    if (message) notify(message,isError);
  }
  const callbackError = takeCallbackError();
  if (callbackError) notify(callbackError,true);
  cleanup = screen.mount?.(go,argument) || cleanup;
  if (route === "home") maybeStartGuide(); // opens once per account
}

function showProgressStatus() {
  const status = app.querySelector("#progress-sync");
  if (!status) return;
  status.textContent = progressStatus();
  status.hidden = !status.textContent;
}

window.addEventListener("progress-sync-status", showProgressStatus);
window.addEventListener("hashchange",render);
window.addEventListener("nusaquest-language",render);
startTranslation();
render();
await initializeSession(go,render);
render();
