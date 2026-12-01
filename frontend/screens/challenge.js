import {app} from "../ui.js";
import {quizzes} from "../quiz.js";
import {getProgress, saveProgress, score} from "../progress.js";
import {header, nav, pointsLabel} from "../dashboard-ui.js";

const labels = {quick:"Quick Quiz", picture:"Guess the Picture"};
function nextIndex(mode, progress) {
  return quizzes[mode].findIndex(question => !progress.answered[mode].includes(question.id));
}

export function view(mode) {
  const progress = getProgress();
  if (!mode) {
    return `<div class="dashboard">${header()}<h1>Challenge</h1>${pointsLabel(score(progress))}
      ${Object.entries(labels).map(([id,label]) =>
        `<section class="dash-card"><h2>${label}</h2><p>${progress.answered[id].length} / ${quizzes[id].length} soal selesai</p>
          <a class="dash-button" href="#challenge/${id}">${progress.answered[id].length ? "Lanjutkan" : "Mulai"} →</a></section>`,
      ).join("")}${nav("challenge")}</div>`;
  }
  return `<div class="dashboard"><header class="dash-heading"><a href="#challenge" aria-label="Kembali ke Challenge">‹</a><h1>${labels[mode]}</h1></header>
    <div id="quiz-area"></div>${nav("challenge")}</div>`;
}

export function mount(_go, mode) {
  if (!mode) return;
  const area = app.querySelector("#quiz-area");
  function showQuestion() {
    const progress = getProgress();
    const index = nextIndex(mode, progress);
    if (index === -1) {
      saveProgress(state => { state.lastChallenge = {mode,finished:true}; });
      area.innerHTML = `<section class="dash-card"><h2>Semua soal selesai!</h2><p>${pointsLabel(score(progress))}</p><a class="dash-button" href="#puzzle">View Puzzle →</a></section>`;
      return;
    }
    saveProgress(state => { state.lastChallenge = {mode,index,finished:false}; });
    const question = quizzes[mode][index];
    const round = mode === "quick" ? `Ronde ${Math.floor(index/5)+1}/8 · Soal ${index%5+1}/5` : `Soal ${index+1}/16`;
    area.innerHTML = `<section class="dash-card"><div class="quiz-top"><span>${round}</span>${pointsLabel(score(progress))}</div>
      ${question.visual ? `<div class="quiz-image" role="img" aria-label="Ikon petunjuk">${question.visual}</div>` : ""}
      <p>${question.prompt}</p><div class="quiz-options">${question.options.map((option,choice) =>
        `<button class="quiz-option" type="button" data-option="${choice}">${option}</button>`,
      ).join("")}</div><p class="quiz-feedback" role="status"></p><button class="dash-button" id="next-question" type="button" hidden>Selanjutnya →</button></section>`;
    const feedback = area.querySelector(".quiz-feedback");
    const next = area.querySelector("#next-question");
    const options = area.querySelectorAll("[data-option]");
    for (const button of options) {
      button.onclick = () => {
        if (question.options[Number(button.dataset.option)] !== question.answer) {
          feedback.textContent = "Belum tepat. Coba jawaban lain.";
          return;
        }
        saveProgress(state => {
          if (!state.answered[mode].includes(question.id)) state.answered[mode].push(question.id);
          const upcoming = nextIndex(mode,state);
          state.lastChallenge = {mode,index:upcoming,finished:upcoming === -1};
        });
        for (const option of options) option.disabled = true;
        feedback.textContent = `Benar! +${mode === "quick" ? 10 : 25} poin.`;
        area.querySelector(".points-pill").textContent = `⭐ ${score()}`;
        next.hidden = false;
        next.onclick = showQuestion;
      };
    }
  }
  showQuestion();
}
