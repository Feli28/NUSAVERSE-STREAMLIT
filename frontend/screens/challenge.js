import {app} from "../ui.js";
import {quizzes} from "../challenge-questions.js";
import {imageAsset} from "../image-assets.js";
import {getProgress, saveProgress, score, reward, unlocks, maxPoints} from "../progress.js";
import {header, nav, pointsLabel} from "../dashboard-ui.js";

export const modes = {
  quick:{label:"Quick Quiz", size:5, unit:"Soal"},
  picture:{label:"Guess the Picture", size:2, unit:"Gambar"},
};

function escapeText(text) {
  const escapes = {"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;"};
  return text.replace(/[&<>"]/g, char => escapes[char]);
}

const roundNames = [
  "Pemula", "Jelajah Nusa", "Kenali Budaya", "Langkah Berikutnya",
  "Makin Kenal", "Penjelajah Nusa", "Ahli Budaya", "Nusa Master",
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
  return `<header class="dash-heading"><a href="${back}" aria-label="Kembali">‹</a>
    <h1>${title}</h1>${pointsLabel(points)}</header>`;
}

export function view({mode, round}) {
  const progress = getProgress();
  const points = score(progress);
  if (!mode) {
    return `<div class="dashboard challenge-page">${header()}
      <h1>Challenge</h1><p>Uji pengetahuanmu dan kumpulkan poin.</p>
      <section class="dash-card challenge-progress" aria-label="Progres Challenge"><div>
        <strong>⭐ ${points} / ${maxPoints} poin</strong>
        <progress max="${maxPoints}" value="${points}" aria-label="Progres poin"></progress></div>
        <a href="#puzzle">🧩 ${unlocks(points)} / 16 keping</a></section>
      <h2>Pilih permainan</h2>
      ${Object.entries(modes).map(([id, config]) => {
        const completed = getRounds(id, progress).filter(completeRound).length;
        return `<a class="dash-card challenge-mode" href="#challenge/${id}">
          ${id === "picture" ? `<img src="${imageAsset(quizzes.picture[0].visual)}" alt="">` : '<span class="challenge-mode-icon" aria-hidden="true">📋</span>'}
          <div><h3>${config.label}</h3><p>${completed}/8 round selesai</p>
          <span class="challenge-reward">+${reward[id]} poin per jawaban benar</span></div>
          <span class="challenge-play">Main →</span></a>`;
      }).join("")}${nav("challenge")}</div>`;
  }

  const {label, size, unit} = modes[mode];
  const rounds = getRounds(mode, progress);
  const active = rounds.find(item => !completeRound(item));
  if (round === "lanjut" || (round && (!active || round <= active.number))) {
    return `<div class="dashboard challenge-page">${header()}${heading(label, "#challenge/" + mode, points)}
      <div id="quiz-area"></div>${nav("challenge")}</div>`;
  }

  return `<div class="dashboard challenge-page">${header()}${heading(label, "#challenge", points)}
    <p>${size} ${unit.toLowerCase()} per round · +${reward[mode]} poin per jawaban benar</p>
    ${round ? '<p role="status">Selesaikan round sebelumnya untuk membuka round ini.</p>' : ""}
    <ol class="round-list">${rounds.map(item => {
      const done = completeRound(item);
      const current = item === active;
      const status = done ? "✓ Selesai" : current ? "Siap dimainkan" : "🔒 Terkunci";
      return `<li class="dash-card round-card${current ? " round-current" : ""}">
        <div><h2>Round ${item.number} — ${item.name}</h2>
        <p>${status} · ${size - item.remaining.length}/${size} ${unit.toLowerCase()} · ${size * reward[mode]} poin maks.</p></div>
        ${done || current ? `<a class="dash-button" href="#challenge/${mode}/${item.number}"
          aria-label="${done ? "Lihat hasil" : "Mainkan"} Round ${item.number}">${done ? "Hasil" : item.remaining.length < size ? "Lanjutkan" : "Mulai"} →</a>` : ""}
      </li>`;
    }).join("")}</ol>${nav("challenge")}</div>`;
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
      area.innerHTML = `<section class="dash-card"><h2 tabindex="-1">${title} selesai!</h2>
        <p>${size}/${size} ${unit.toLowerCase()} benar · ${size * reward[mode]}/50 poin round</p>
        <p>${newPieces ? "🧩 1 keping puzzle baru terbuka! · " : ""}${unlocks(score(progress))}/16 keping terkumpul</p>
        <div class="round-actions">
          ${next ? `<a class="dash-button" href="#challenge/${mode}/${next.number}">Lanjut ke Round ${next.number} →</a>` :
          '<a class="dash-button" href="#challenge">Pilih mode Challenge →</a>'}
          <a href="#puzzle">Lihat puzzle →</a>
        </div></section>`;
      if (shouldFocus) area.querySelector("h2").focus();
      return;
    }

    const index = quizzes[mode].indexOf(question);
    saveProgress(state => { state.lastChallenge = {mode,index,finished:false}; });
    area.innerHTML = `<section class="dash-card quiz-card"><h2 tabindex="-1">${title}</h2>
      <p class="challenge-reward">${unit} ${current.questions.indexOf(question) + 1}/${size}</p>
      ${question.visual ? `<img class="quiz-image" src="${escapeText(imageAsset(question.visual))}" alt="Ilustrasi petunjuk budaya">` : ""}
      <p class="quiz-prompt">${escapeText(question.prompt)}</p><div class="quiz-options">${question.options.map((option, choice) =>
        `<button class="quiz-option" type="button" data-option="${choice}"><span aria-hidden="true">${String.fromCharCode(65 + choice)}.</span> ${escapeText(option)}</button>`,
      ).join("")}</div><p class="quiz-feedback" role="status"></p>
      <button class="dash-button" id="next-question" type="button" hidden>${current.remaining.length === 1 ? "Lihat hasil round" : "Selanjutnya"} →</button></section>`;
    if (shouldFocus) area.querySelector("h2").focus();
    const feedback = area.querySelector(".quiz-feedback");
    const next = area.querySelector("#next-question");
    const options = area.querySelectorAll("[data-option]");
    for (const button of options) {
      button.onclick = () => {
        if (button.disabled) return;
        if (question.options[Number(button.dataset.option)] !== question.answer) {
          feedback.textContent = "Belum tepat. Coba jawaban lain.";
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
        feedback.textContent = `Benar!${points > before ? ` +${reward[mode]} poin.` : ""}${pieces ? " 🧩 Keping puzzle baru terbuka." : ""}`;
        app.querySelector(".points-pill").textContent = `⭐ ${points}`;
        next.hidden = false;
        next.onclick = () => showQuestion(pieces, true);
        next.focus();
      };
    }
  }
  showQuestion();
}
