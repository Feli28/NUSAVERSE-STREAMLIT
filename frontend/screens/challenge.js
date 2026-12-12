import {app} from "../ui.js";
import {quizzes} from "../challenge-questions.js";
import {imageAsset} from "../image-assets.js";
import {getProgress, saveProgress, score, reward, unlocks, maxPoints, pieceCost} from "../progress.js";
import {header, pointsLabel} from "../dashboard-ui.js";
import {questionText} from "../i18n.js";

export const modes = {
  quick:{label:"Quick Quiz", size:5, unit:"Question", description:"Answer questions about Indonesian culture."},
  picture:{label:"Guess the Picture", size:2, unit:"Picture", description:"Identify the culture shown in each picture."},
};

function escapeText(text) {
  const escapes = {"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;"};
  return text.replace(/[&<>"]/g, char => escapes[char]);
}

const roundNames = [
  "Beginner", "Explore Nusa", "Discover Culture", "Next Steps",
  "Go Deeper", "Nusa Explorer", "Culture Expert", "Nusa Master",
];

function getRounds(mode, progress) {
  const {size} = modes[mode];
  const answered = new Set(progress.answered[mode]);
  return roundNames.map((name, index) => ({
    name,
    number:index + 1,
    questions:quizzes[mode].slice(index * size, (index + 1) * size),
  })).map(round => ({
    ...round,
    remaining:round.questions.filter(question => !answered.has(question.id)),
  }));
}

function completeRound(round) {
  return round.remaining.length === 0;
}

function heading(title, back, points) {
  return `<header class="dash-heading"><a href="${back}" aria-label="Back">‹</a>
    <h1>${title}</h1>${pointsLabel(points)}</header>`;
}

export function view({mode, round}) {
  const progress = getProgress();
  const points = score(progress);
  if (!mode) {
    return `<div class="dashboard challenge-page">${header()}
      <h1>Challenge</h1><p>Test your knowledge and earn points!</p>
      <section class="dash-card challenge-progress" aria-label="Challenge progress"><div>
        <strong>⭐ ${points} / ${maxPoints} points</strong>
        <progress max="${maxPoints}" value="${points}" aria-label="Points progress"></progress></div>
        <a href="#puzzle">🧩 ${unlocks(points)} / 16 pieces</a></section>
      <p class="reward-hint">Earn points in either game. Every ${pieceCost} points unlocks a puzzle piece.</p>
      <a class="dash-card weekly-leaderboard-link" href="#leaderboard"><span class="challenge-leaderboard-title"><span aria-hidden="true">🏆</span> Leaderboard</span> <span class="culture-arrow" aria-hidden="true"></span></a>
      <h2>Choose Your Challenge</h2>
      ${Object.entries(modes).map(([id, config]) => {
        const completed = getRounds(id, progress).filter(completeRound).length;
        return `<a class="dash-card challenge-mode" href="#challenge/${id}">
          ${id === "picture" ? `<img src="${imageAsset(quizzes.picture[0].visual)}" alt="">` : '<span class="challenge-mode-icon" aria-hidden="true">📋</span>'}
          <div><h3>${config.label}</h3><p>${config.description}</p><p>${completed} of 8 rounds completed</p>
          <span class="challenge-reward">+${reward[id]} points per correct answer</span></div>
          <span class="challenge-play">Play →</span></a>`;
      }).join("")}</div>`;
  }

  const {label, size, unit} = modes[mode];
  const rounds = getRounds(mode, progress);
  const active = rounds.find(item => !completeRound(item));
  if (round === "lanjut" || (round && (!active || round <= active.number))) {
    return `<div class="dashboard challenge-page">${header()}${heading(label, "#challenge/" + mode, points)}
      <div id="quiz-area"></div></div>`;
  }

  return `<div class="dashboard challenge-page">${header()}${heading(label, "#challenge", points)}
    <p>${size} ${unit.toLowerCase()}s per round · +${reward[mode]} points per correct answer</p>
    ${round ? '<p class="reward-hint" role="status">Complete the previous round to unlock this one.</p>'
      : active && active.number < rounds.length ? '<p class="reward-hint">Finish a round to unlock the next one.</p>' : ""}
    <ol class="round-list">${rounds.map(item => {
      const done = completeRound(item);
      const current = item === active;
      const status = done ? "✓ Completed" : current ? "Ready to play" : "🔒 Locked";
      return `<li class="dash-card round-card${current ? " round-current" : ""}">
        <div><h2>Round ${item.number} — ${item.name}</h2>
        <p>${status} · ${size - item.remaining.length}/${size} ${unit.toLowerCase()} · ${size * reward[mode]} points max.</p></div>
        ${done || current ? `<a class="dash-button" href="#challenge/${mode}/${item.number}"
          aria-label="${done ? "View results for" : "Play"} Round ${item.number}">${done ? "Results" : item.remaining.length < size ? "Continue" : "Start"} →</a>` : ""}
      </li>`;
    }).join("")}</ol></div>`;
}

export function mount(_go, {mode, round}) {
  const area = app.querySelector("#quiz-area");
  if (!area) return;
  const {size, unit} = modes[mode];
  if (round === "lanjut") {
    const rounds = getRounds(mode, getProgress());
    return void _go(`challenge/${mode}/${rounds.find(item => !completeRound(item))?.number ?? rounds.length}`);
  }

  function showQuestion(newPieces = 0, shouldFocus = false) {
    const progress = getProgress();
    const rounds = getRounds(mode, progress);
    const current = rounds[round - 1];
    const title = `Round ${round} — ${current.name}`;
    const question = current.remaining[0];
    if (!question) {
      const next = rounds.find(item => !completeRound(item));
      area.innerHTML = `<section class="dash-card"><h2 tabindex="-1">${title} complete!</h2>
        <p>${size}/${size} ${unit.toLowerCase()}s correct · ${size * reward[mode]}/50 round points</p>
        <p>${newPieces ? "🧩 1 new puzzle piece unlocked! · " : ""}${unlocks(score(progress))}/16 pieces collected</p>
        <div class="round-actions">
          ${next ? `<a class="dash-button" href="#challenge/${mode}/${next.number}">Continue to Round ${next.number} →</a>` :
          '<a class="dash-button" href="#challenge">Choose a Challenge →</a>'}
          <a href="#puzzle">View Puzzle →</a>
        </div></section>`;
      if (shouldFocus) area.querySelector("h2").focus();
      return;
    }

    const index = quizzes[mode].indexOf(question);
    const shown = questionText(mode, {}, question); // wording only; answers stay on the English data
    saveProgress(state => { state.lastChallenge = {mode,index,finished:false}; });
    area.innerHTML = `<section class="dash-card quiz-card"><h2 tabindex="-1">${title}</h2>
      <p class="challenge-reward">${unit} ${current.questions.indexOf(question) + 1}/${size}</p>
      ${question.visual ? `<img class="quiz-image" src="${escapeText(imageAsset(question.visual))}" alt="Culture clue illustration">` : ""}
      <p class="quiz-prompt">${escapeText(shown.prompt)}</p><div class="quiz-options">${shown.options.map((option, choice) =>
        `<button class="quiz-option" type="button" data-option="${choice}"><span aria-hidden="true">${String.fromCharCode(65 + choice)}.</span> ${escapeText(option)}</button>`,
      ).join("")}</div><p class="quiz-feedback" role="status"></p>
      <button class="dash-button" id="next-question" type="button" hidden>${current.remaining.length === 1 ? "View results for round" : "Next Question"} →</button></section>`;
    if (shouldFocus) area.querySelector("h2").focus();
    const feedback = area.querySelector(".quiz-feedback");
    const next = area.querySelector("#next-question");
    const options = area.querySelectorAll("[data-option]");
    for (const button of options) {
      button.onclick = () => {
        if (button.disabled) return;
        if (question.options[Number(button.dataset.option)] !== question.answer) {
          button.classList.add("quiz-incorrect");
          feedback.textContent = "Not quite. Try another answer.";
          return;
        }
        const before = score();
        saveProgress(state => {
          if (!state.answered[mode].includes(question.id)) state.answered[mode].push(question.id);
          const upcoming = quizzes[mode].findIndex(item => !state.answered[mode].includes(item.id));
          state.lastChallenge = {mode,index:upcoming,finished:upcoming === -1};
        });
        const points = score();
        const pieces = unlocks(points) - unlocks(before);
        for (const option of options) option.disabled = true;
        button.classList.add("quiz-correct");
        feedback.textContent = `Correct!${points > before ? ` +${reward[mode]} points.` : ""}${pieces ? " 🧩 New puzzle piece unlocked." : ""}`;
        app.querySelector(".points-pill").textContent = `⭐ ${points}`;
        next.hidden = false;
        next.onclick = () => showQuestion(pieces, true);
        next.focus();
      };
    }
  }
  showQuestion();
}
