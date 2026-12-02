import {score, unlocks} from "../progress.js";
import {pointsLabel, puzzleGrid, target} from "../dashboard-ui.js";

export function view() {
  const points = score();
  return `<div class="dashboard"><header class="dash-heading"><a href="#home" aria-label="Kembali ke Home">‹</a>
    <h1>Your Culture Puzzle</h1>${pointsLabel(points)}</header>
    <section class="dash-card large-puzzle"><h2>Discover Indonesian Cultures</h2>
      <p>${unlocks(points)} / 16 Open Pieces</p>${puzzleGrid(points)}
      <p class="target">${unlocks(points) === 16 ? "✓" : "🔒"} ${target(points)}</p><a class="dash-button" href="#challenge">Play the Quiz to Earn Points →</a>
    </section></div>`;
}
