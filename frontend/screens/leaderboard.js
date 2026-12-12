import {app} from "../ui.js";
import {client} from "../session.js";
import {header} from "../dashboard-ui.js";
import {dateLocale} from "../i18n.js";

const makeDateFormat = () => new Intl.DateTimeFormat(dateLocale(), {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});
const hour = 3_600_000;
const day = 24 * hour;

export function view(period) {
  const monthly = period === "monthly";
  const label = monthly ? "Month" : "Week";
  return `<div class="dashboard challenge-page weekly-leaderboard">
    ${header()}
    <header class="dash-heading"><a href="#challenge" aria-label="Back to Challenge">‹</a><h1>Leaderboard</h1></header>
    <nav class="leaderboard-periods" aria-label="Leaderboard period">
      <a href="#leaderboard" ${monthly ? "" : 'aria-current="page"'}>Weekly</a>
      <a href="#leaderboard/monthly" ${monthly ? 'aria-current="page"' : ""}>Monthly</a>
    </nav>
    <section class="dash-card weekly-countdown" aria-label="${label} countdown">
      <span class="weekly-trophy" aria-hidden="true">🏆</span>
      <div><h2>${label} Ends In</h2><p id="weekly-countdown">—</p><p id="weekly-dates"></p></div>
      <button id="weekly-refresh" class="dash-button" type="button">Refresh</button>
    </section>
    <p id="weekly-status" role="status"></p>
    <section class="dash-card weekly-board" aria-labelledby="weekly-top-title">
      <h2 id="weekly-top-title">Top 10 This ${label}</h2>
      <p id="weekly-empty" hidden>No scores this ${label.toLowerCase()} yet.</p>
      <ol id="weekly-podium" class="weekly-podium" aria-label="Top three players" hidden></ol>
      <div id="weekly-list" hidden>
        <div class="weekly-table-heading" aria-hidden="true"><span>Rank</span><span>Player</span><span>Points</span></div>
        <ol id="weekly-leaders" class="weekly-leaders"></ol>
      </div>
    </section>
    <section class="dash-card weekly-own" aria-labelledby="weekly-your-title">
      <span id="weekly-own-badge" class="weekly-own-badge" aria-hidden="true">—</span>
      <div><h2 id="weekly-your-title">Your Rank</h2><p id="weekly-your-rank">—</p></div>
      <a class="dash-button" href="#challenge">Play</a>
    </section>
  </div>`;
}

function textElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

// The username is shown exactly as typed; only the "(You)" marker is translated.
function nameElement(className, entry) {
  const element = textElement("strong", className, entry.username);
  element.setAttribute("translate", "no");
  if (entry.is_you) {
    const you = document.createElement("span");
    you.setAttribute("translate", "yes");
    you.textContent = " (You)";
    element.append(you);
  }
  return element;
}

function renderPodium(entries) {
  return entries.map((entry, index) => {
    const item = textElement("li", "weekly-podium-person", "");
    item.dataset.slot = String(index + 1);
    const avatar = textElement("span", "weekly-podium-avatar", entry.username.slice(0, 1).toUpperCase());
    avatar.setAttribute("aria-hidden", "true");
    item.append(
      avatar,
      nameElement("weekly-podium-name", entry),
      textElement("span", "weekly-podium-score", `${entry.points} pts`),
      textElement("span", "weekly-podium-step", `#${entry.rank}`),
    );
    return item;
  });
}

export function mount(_go, period) {
  const monthly = period === "monthly";
  const periodName = monthly ? "month" : "week";
  const controller = new AbortController();
  const status = app.querySelector("#weekly-status");
  const countdown = app.querySelector("#weekly-countdown");
  const dates = app.querySelector("#weekly-dates");
  const podium = app.querySelector("#weekly-podium");
  const list = app.querySelector("#weekly-list");
  const empty = app.querySelector("#weekly-empty");
  const yourRank = app.querySelector("#weekly-your-rank");
  const rankBadge = app.querySelector("#weekly-own-badge");
  const leaders = app.querySelector("#weekly-leaders");
  const refresh = app.querySelector("#weekly-refresh");
  let interval;
  let endTime;
  let refreshedAtEnd;

  function updateCountdown() {
    const seconds = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor(seconds / 3600) % 24;
    const minutes = Math.floor(seconds / 60) % 60;
    const remaining = seconds % 60;
    const pad = value => String(value).padStart(2, "0");
    countdown.textContent = `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(remaining)}s`;
    if (seconds === 0 && refreshedAtEnd !== endTime && !refresh.disabled) {
      refreshedAtEnd = endTime;
      void load();
    }
  }

  async function load() {
    refresh.disabled = true;
    status.textContent = "Loading ranks…";
    try {
      const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]);
      const {data,error} = await client.rpc(monthly ? "monthly_leaderboard" : "weekly_leaderboard").abortSignal(signal);
      if (controller.signal.aborted) return;
      if (error) throw error;

      const start = new Date(`${monthly ? data.month_start : data.week_start}T00:00:00Z`);
      const nextStart = monthly
        ? Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1)
        : start.getTime() + 7 * day;
      dates.textContent = `${makeDateFormat().formatRange(start, nextStart - day)} · WIB`;
      endTime = nextStart - 7 * hour;
      updateCountdown();
      interval ??= setInterval(updateCountdown, 1000);

      rankBadge.textContent = data.me ? `#${data.me.rank}` : "—";
      yourRank.textContent = data.me ? `${data.me.points} points this ${periodName}` : "Earn Challenge points to get ranked.";

      const topThree = data.leaders.slice(0, 3);
      const remaining = data.leaders.slice(3);
      podium.replaceChildren(...renderPodium(topThree));
      podium.hidden = !topThree.length;
      empty.hidden = Boolean(topThree.length);
      list.hidden = !remaining.length;
      leaders.replaceChildren(...remaining.map(entry => {
        const row = textElement("li", "weekly-leader", "");
        row.append(
          textElement("span", "", `#${entry.rank}`),
          nameElement("", entry),
          textElement("span", "", `${entry.points} pts`),
        );
        return row;
      }));
      status.textContent = "";
    } catch {
      if (!controller.signal.aborted) status.textContent = "Could not load ranks. Try Refresh.";
    } finally {
      refresh.disabled = false;
    }
  }

  refresh.onclick = () => void load();
  void load();
  return () => {
    controller.abort();
    clearInterval(interval);
  };
}
