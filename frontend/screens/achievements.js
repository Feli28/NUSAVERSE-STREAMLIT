import {cultures} from "../cultures.js";
import {quizzes} from "../challenge-questions.js";
import {getProgress, maxPoints, recentPointAwards, reward, score, unlocks} from "../progress.js";
import {header, target} from "../dashboard-ui.js";
import {modes} from "./challenge.js";

const ranks = ["New Explorer", "Culture Seeker", "Island Explorer", "Explorer of the Archipelago",
  "Heritage Explorer", "Culture Guide", "Heritage Guide", "Culture Expert", "Nusa Master"];

export function view() {
  const progress = getProgress();
  const points = score(progress);
  const rank = Math.min(ranks.length - 1, Math.floor(points / 100));
  const recent = recentPointAwards().flatMap(({mode,id}) => {
    if (!Object.hasOwn(modes,mode) || !progress.answered[mode].includes(id)) return [];
    const index = quizzes[mode].findIndex(question => question.id === id);
    if (index < 0) return [];
    const {label,size} = modes[mode];
    return [{label, mode, round:Math.floor(index / size) + 1, question:index % size + 1}];
  }).slice(0,6);
  return `<div class="dashboard achievements-page">
    <div class="gallery-header"><a href="#home" aria-label="Back to Home">‹</a>${header()}</div>
    <h1>Progress &amp; Achievements</h1>
    <section class="dash-card points-layout achievement-overview">
      <div class="points-ring" style="--progress:${points / maxPoints * 100}%"><div>⭐<br><strong>${points} / ${maxPoints}</strong><br>Points</div></div>
      <div><h2>Level ${rank + 1} · ${ranks[rank]}</h2><p class="target">${target(points)}</p></div>
    </section>
    <section class="dash-card achievement-links" aria-label="Collections">
      <a href="#badges">🏅 ${progress.badges.length}/${cultures.length} Badges <span class="home-chevron" aria-hidden="true"></span></a>
      <a href="#puzzle">🧩 ${unlocks(points)}/16 Puzzle Pieces <span class="home-chevron" aria-hidden="true"></span></a>
    </section>
    <h2>Latest Points History</h2>
    <section class="dash-card points-history">
      <small>Recent points earned on this device</small>
      ${recent.length ? `<ul>${recent.map(item => `<li><span><strong>${item.label} · Round ${item.round}</strong><small>Question ${item.question}</small></span><strong>+${reward[item.mode]}</strong></li>`).join("")}</ul>`
        : '<p>No recent point awards on this device.</p>'}
    </section>
    <a class="dash-button" href="#challenge">Play a Challenge to Earn Points →</a>
  </div>`;
}
