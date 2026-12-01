import {imageAsset} from "../image-assets.js";
import {app} from "../ui.js";
import {cultures, topics} from "../cultures.js";
import {getProgress, saveProgress} from "../progress.js";
import {cultureArt, cultureLink, header, nav} from "../dashboard-ui.js";
import {miniQuiz} from "../quiz.js";

export function view() {
  const {badges} = getProgress();
  return `<div class="dashboard explore-page">${header()}<p class="explore-tag">⌖ Nusa Explore</p>
    <h1>Discover Indonesian Cultures</h1><p>Learn about the diverse cultures, traditions, and heritage across Indonesia!</p>
    <div class="culture-list" aria-label="Daftar budaya" tabindex="0">${cultures.map(item => cultureLink(item)).join("")}</div>
    <section class="dash-card badge-card"><h2>Cultural Badges</h2><div class="dash-carousel badges" aria-label="Koleksi badge" tabindex="0">${cultures.map(culture => {
      const earned = badges.includes(culture.id);
      return `<a class="badge ${earned ? "earned" : ""}" href="#culture/${culture.id}" aria-label="${culture.name}, ${earned ? "badge diperoleh" : "badge terkunci"}"><div class="badge-art" aria-hidden="true">
        ${culture.id === "toraja"
          ? `<img src="${imageAsset("assets/puzzle/15.webp")}" alt="" loading="lazy"><span class="badge-name">Toraja</span>`
          : `<img src="${imageAsset(`assets/badges/${culture.id}.webp`)}" alt="" loading="lazy">`}
        ${earned ? "" : '<span class="badge-lock">🔒</span>'}
      </div></a>`;
    }).join("")}</div></section>${nav("explore")}</div>`;
}

export const detail = {
  view(culture) {
    return `<div class="dashboard"><header class="dash-heading"><a href="#explore" aria-label="Kembali ke Explore">‹</a><h1>${culture.name} Culture</h1></header>
      ${cultureArt(culture)}
      <div class="culture-topics">${culture.entries.map(([name,text,icon],index) =>
        `<details class="dash-card topic" data-topic="${index}"><summary>${icon} ${topics[index]} · ${name}</summary><p>${text}</p></details>`,
      ).join("")}</div>
      <section class="dash-card"><h2>Mini Quiz</h2><p>Jawab empat soal untuk memperoleh badge budaya.</p>
        <button class="dash-button" id="start-mini" type="button">Mulai Mini Quiz</button><div id="mini-area"></div></section>${nav("explore")}</div>`;
  },
  mount(_go, culture) {
    const previous = getProgress().lastExplore;
    saveProgress(progress => {
      if (previous?.id !== culture.id) progress.lastExplore = {id:culture.id, topic:null};
    });
    for (const entry of app.querySelectorAll(".topic")) {
      entry.addEventListener("toggle", () => {
        if (!entry.open || !entry.isConnected) return;
        const index = Number(entry.dataset.topic);
        saveProgress(progress => {
          progress.lastExplore = {id:culture.id, topic:culture.entries[index][0]};
        });
      });
    }
    const questions = miniQuiz(culture);
    const area = app.querySelector("#mini-area");
    const start = app.querySelector("#start-mini");
    start.onclick = () => {
      start.hidden = true;
      area.innerHTML = `<form>${questions.map((question,index) =>
        `<fieldset><legend>${index+1}. ${question.prompt}</legend>${question.options.map((option,choice) =>
          `<label class="quiz-radio"><input type="radio" name="q${index}" value="${choice}" required>${option}</label>`,
        ).join("")}</fieldset>`,
      ).join("")}<button class="dash-button" type="submit">Periksa Jawaban</button><p role="status"></p></form>`;
      area.querySelector("form").onsubmit = event => {
        event.preventDefault();
        const answers = new FormData(event.currentTarget);
        const correct = questions.filter((question,index) => question.options[Number(answers.get("q"+index))] === question.answer).length;
        const feedback = area.querySelector("[role=status]");
        if (correct === questions.length) {
          saveProgress(progress => {
            if (!progress.badges.includes(culture.id)) progress.badges.push(culture.id);
          });
          area.innerHTML = '<p role="status">🏆 Badge berhasil dibuka!</p><a href="#explore">Lihat koleksi badge →</a>';
        } else {
          feedback.textContent = `${correct} / ${questions.length} benar. Coba lagi!`;
        }
      };
    };
  },
};
