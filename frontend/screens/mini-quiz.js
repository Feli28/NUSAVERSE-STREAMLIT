import {app} from "../ui.js";
import {badgeArt, header, pointsLabel} from "../dashboard-ui.js";
import {getProgress, saveProgress, score} from "../progress.js";
import {miniQuiz} from "../quiz.js";
import {questionText} from "../i18n.js";

export function view(culture) {
  return `<div class="dashboard mini-quiz-page">
    <div class="gallery-header"><a href="#culture/${culture.id}" aria-label="Back to Cultural Gallery">‹</a>${header()}${pointsLabel(score())}</div>
    <h1>Mini Quiz</h1><p>${culture.name} Culture · Badge Quiz</p>
    <div id="mini-area"></div>
  </div>`;
}

export function mount(_go, culture) {
  const questions = miniQuiz(culture);
  const area = app.querySelector("#mini-area");
  const alreadyEarned = getProgress().badges.includes(culture.id);
  let index = 0;

  function showQuestion(focus = false) {
    const question = questions[index];
    // Only the wording changes with the language; answers are still checked against the English data.
    const shown = questionText("mini", {culture:culture.id, index}, question);
    area.innerHTML = `<section class="dash-card quiz-card mini-question">
      <span class="challenge-reward">Question ${index + 1} of ${questions.length}</span>
      <h2 class="quiz-prompt" tabindex="-1">${shown.prompt}</h2>
      <div class="quiz-options">${shown.options.map((option, choice) =>
        `<button class="quiz-option" type="button" data-choice="${choice}"><span aria-hidden="true">${String.fromCharCode(65 + choice)}.</span> ${option}</button>`,
      ).join("")}</div>
      <p class="quiz-feedback" role="status"></p>
      <button class="dash-button" id="next-question" type="button" hidden>${index + 1 === questions.length ? "View Badge" : "Next Question"} →</button>
    </section>`;
    if (focus) area.querySelector("h2").focus();
    const options = [...area.querySelectorAll("[data-choice]")];
    const feedback = area.querySelector(".quiz-feedback");
    const next = area.querySelector("#next-question");
    for (const button of options) {
      button.onclick = () => {
        if (question.options[Number(button.dataset.choice)] !== question.answer) {
          button.classList.add("quiz-incorrect");
          feedback.textContent = "Not quite. Try another answer.";
          return;
        }
        for (const option of options) option.disabled = true;
        button.classList.add("quiz-correct");
        feedback.textContent = "Correct!";
        if (index + 1 === questions.length) {
          saveProgress(progress => {
            if (!progress.badges.includes(culture.id)) progress.badges.push(culture.id);
          });
        }
        next.hidden = false;
        next.focus();
      };
    }
    next.onclick = () => {
      index += 1;
      if (index < questions.length) return showQuestion(true);
      area.innerHTML = `<section class="dash-card mini-result">
        <h2 tabindex="-1">${alreadyEarned ? "Mini Quiz Complete!" : "Badge Unlocked!"}</h2>
        ${badgeArt(culture, true)}
        <p>You answered all ${questions.length} questions correctly.</p>
        <a class="dash-button" href="#badges">View Badge Collection →</a>
      </section>`;
      area.querySelector("h2").focus();
    };
  }

  showQuestion();
}
