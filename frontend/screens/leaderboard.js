import {app} from "../ui.js";
import {client} from "../session.js";
import {header} from "../dashboard-ui.js";

const dateFormat = new Intl.DateTimeFormat("en", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

export function view() {
  return `<div class="dashboard challenge-page weekly-leaderboard">
    ${header()}
    <header class="dash-heading"><a href="#challenge" aria-label="Back to Challenge">‹</a><h1>Weekly Leaderboard</h1></header>
    <p>Earn points in Challenge to join this week’s ranking. A new week begins on Monday at 00:00 WIB.</p>
    <p id="weekly-status" role="status"></p>
    <section class="dash-card" aria-labelledby="weekly-your-title">
      <h2 id="weekly-your-title">Your Rank</h2>
      <p id="weekly-your-rank">—</p>
    </section>
    <section class="dash-card" aria-labelledby="weekly-top-title">
      <h2 id="weekly-top-title">Top 10 This Week</h2>
      <ol id="weekly-leaders" class="weekly-leaders"></ol>
    </section>
    <button id="weekly-refresh" class="dash-button" type="button">Refresh</button>
  </div>`;
}

export function mount() {
  const controller = new AbortController();
  const status = app.querySelector("#weekly-status");
  const yourRank = app.querySelector("#weekly-your-rank");
  const leaders = app.querySelector("#weekly-leaders");
  const refresh = app.querySelector("#weekly-refresh");

  async function load() {
    refresh.disabled = true;
    status.textContent = "Loading weekly ranks…";
    try {
      const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]);
      const {data,error} = await client.rpc("weekly_leaderboard").abortSignal(signal);
      if (controller.signal.aborted) return;
      if (error) throw error;
      const start = new Date(`${data.week_start}T00:00:00Z`);
      const end = new Date(start);
      end.setUTCDate(end.getUTCDate() + 6);
      status.textContent = `${dateFormat.formatRange(start, end)} · WIB`;
      yourRank.textContent = data.me
        ? `#${data.me.rank} · ${data.me.points} points`
        : "Earn your first Challenge points this week to get ranked.";

      leaders.replaceChildren();
      if (!data.leaders.length) {
        const empty = document.createElement("li");
        empty.textContent = "No scores this week yet.";
        leaders.append(empty);
      }
      for (const entry of data.leaders) {
        const row = document.createElement("li");
        row.className = "weekly-leader";
        const rank = document.createElement("span");
        rank.textContent = `#${entry.rank}`;
        const name = document.createElement("strong");
        name.textContent = entry.username + (entry.is_you ? " (You)" : "");
        const points = document.createElement("span");
        points.textContent = `${entry.points} pts`;
        row.append(rank, name, points);
        leaders.append(row);
      }
    } catch {
      if (!controller.signal.aborted) status.textContent = "Could not load weekly ranks. Try Refresh.";
    } finally {
      refresh.disabled = false;
    }
  }

  refresh.onclick = () => void load();
  void load();
  return () => controller.abort();
}
