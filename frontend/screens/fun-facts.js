import {app} from "../ui.js";
import {cultureFacts} from "../culture-facts.js";
import {imageAsset} from "../image-assets.js";
import {saveProgress} from "../progress.js";
import {localizeFacts} from "../i18n.js";
import {detail as gallery} from "./explore.js";

// Horizontal crop positions keep faces centered inside the portrait frame.
const portraitPosition = {ambon:50, batak:6, chinese:10, javanese:4, kalimantan:10, papuan:9, toraja:52};

export function view({culture,index}) {
  const entries = localizeFacts(culture.id, cultureFacts[culture.id]);
  return `${gallery.view(culture)}
    <dialog class="fact-book" aria-labelledby="fact-book-title">
      <header class="fact-book-header">
        <h1 id="fact-book-title"><span aria-hidden="true">💡</span> Did You Know?</h1>
        <button type="button" class="fact-book-close" aria-label="Close Fun Facts" autofocus>×</button>
      </header>
      <div class="fact-book-body">
        <article class="fact-sheet" aria-live="polite" aria-atomic="true">
          <div>
            <span class="fact-culture">${culture.name} Culture</span>
            <h2>${entries[index][0]}</h2>
            <p>${entries[index][1]}</p>
          </div>
          <div class="fact-illustration" style="--portrait-horizontal:${portraitPosition[culture.id]}%">
            <img alt="">
          </div>
        </article>
      </div>
      <footer class="fact-book-footer">
        <button type="button" class="fact-book-arrow" aria-label="Previous fact"><span aria-hidden="true">‹</span></button>
        <div class="fact-book-pagination">
          <span class="fact-book-counter"></span>
          <div class="carousel-dots" role="group" aria-label="Choose a fact">
            ${entries.map((_, i) => `<button type="button" aria-label="Go to fact ${i + 1}"></button>`).join("")}
          </div>
        </div>
        <button type="button" class="fact-book-arrow" aria-label="Next fact"><span aria-hidden="true">›</span></button>
      </footer>
    </dialog>`;
}

export function mount(go, {culture,index,fromGallery}) {
  const entries = localizeFacts(culture.id, cultureFacts[culture.id]);
  const dialog = app.querySelector(".fact-book");
  const sheet = dialog.querySelector(".fact-sheet");
  const body = dialog.querySelector(".fact-book-body");
  const heading = sheet.querySelector("h2");
  const description = sheet.querySelector("p");
  const illustration = sheet.querySelector(".fact-illustration");
  const image = illustration.querySelector("img");
  const portrait = imageAsset(`assets/cultures/${culture.id}.webp`);
  const counter = dialog.querySelector(".fact-book-counter");
  const dots = [...dialog.querySelectorAll(".carousel-dots button")];
  const [previous,next] = dialog.querySelectorAll(".fact-book-arrow");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let closing = false;
  let turn;
  let turningOut = false;

  function showIllustration(path) {
    illustration.classList.toggle("fact-portrait", !path);
    image.src = path ? imageAsset(path) : portrait;
  }

  image.addEventListener("error", () => {
    if (!illustration.classList.contains("fact-portrait")) showIllustration();
  });

  function update() {
    const [title, text, art] = entries[index];
    heading.textContent = title;
    description.textContent = text;
    showIllustration(art);
    counter.textContent = `Fact ${index + 1} of ${entries.length}`;
    previous.setAttribute("aria-disabled", String(index === 0));
    next.setAttribute("aria-disabled", String(index === entries.length - 1));
    dots.forEach((dot, i) => {
      if (i === index) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
  }

  async function turnTo(target) {
    if (closing || turningOut || target === index || target < 0 || target >= entries.length) return;
    const direction = target > index ? 1 : -1;
    turn?.cancel();
    if (!reducedMotion.matches) {
      turningOut = true;
      const folded = `perspective(820px) rotateY(${direction * -54}deg)`;
      turn = sheet.animate([{transform:"none", opacity:1}, {transform:folded, opacity:0.28}], {duration:130, easing:"ease-in", fill:"forwards"});
      await turn.finished.catch(() => {});
      if (closing || !dialog.isConnected) return;
      turn.cancel();
      turningOut = false;
    }
    index = target;
    update();
    body.scrollTop = 0;
    history.replaceState(history.state, "", `#facts/${culture.id}/${index}`);
    if (!reducedMotion.matches) {
      turn = sheet.animate([
        {transform:`perspective(820px) rotateY(${direction * 54}deg)`, opacity:0.28},
        {transform:"none", opacity:1},
      ], {duration:200, easing:"ease-out"});
    }
  }

  async function close() {
    if (closing) return;
    closing = true;
    turn?.cancel();
    dialog.classList.add("fact-book-closing");
    await Promise.all(dialog.getAnimations().map(animation => animation.finished.catch(() => {})));
    if (!dialog.isConnected) return;
    dialog.close();
    if (fromGallery) history.back();
    else {
      history.replaceState(history.state, "", `#culture/${culture.id}`);
      go(`culture/${culture.id}`);
    }
  }

  previous.onclick = () => turnTo(index - 1);
  next.onclick = () => turnTo(index + 1);
  dots.forEach((dot, i) => { dot.onclick = () => turnTo(i); });
  dialog.querySelector(".fact-book-close").onclick = close;
  dialog.addEventListener("cancel", event => { event.preventDefault(); void close(); });
  dialog.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    void turnTo(index + (event.key === "ArrowRight" ? 1 : -1));
  });
  update();
  dialog.showModal();
  saveProgress(progress => { progress.lastExplore = {id:culture.id, topic:"Fun Facts"}; });
  return () => { turn?.cancel(); dialog.close(); };
}
