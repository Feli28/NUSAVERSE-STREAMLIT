import {app} from "../ui.js";
import {cultures} from "../cultures.js";
import {cultureLink, header} from "../dashboard-ui.js";
import {analyzePhoto, drawBoxes, matchCulture} from "../detect-api.js";

const choices = [
  ["upload","Upload from Gallery"],
  ["photo","Take a Photo"],
  ["live","Live Cam"],
];
const holdTime = 5000;
const maxPhotoSize = 5 * 1024 * 1024;
const legal = "This estimate can be wrong and cannot determine anyone’s ethnicity.";

export const html = '<section class="detect-flow" aria-label="Culture detection"></section>';

const action = (name, text, small = false) =>
  `<button type="button" class="detect-button${small ? " secondary" : ""}" data-action="${name}">${text}</button>`;

function photoPreview() {
  return '<div class="detect-media"><div class="media-empty">◎</div><img alt="Selected photo" hidden><video muted playsinline hidden></video><canvas aria-hidden="true"></canvas></div>';
}

export function mount(go) {
  const host = app.querySelector(".detect-flow");
  if (!document.querySelector('link[data-detect-ui]')) {
    const styles = document.createElement("link");
    styles.rel = "stylesheet";
    styles.href = new URL("../detect.css", import.meta.url).href;
    styles.dataset.detectUi = "";
    document.head.append(styles);
  }

  let page = "options";
  let method = "upload";
  let photo;
  let photoUrl;
  let result;
  let picked;
  let stream;
  let timer;
  let request;
  let voteTimer;
  let progressTimer;
  let deadline;
  const votes = new Map();
  let cameraGeneration = 0;
  let version = 0;
  const capture = document.createElement("canvas");

  function stopCamera() {
    cameraGeneration++;
    clearTimeout(timer);
    request?.abort();
    request = undefined;
    stream?.getTracks().forEach(track => track.stop());
    stream = undefined;
    clearTimeout(voteTimer);
    clearInterval(progressTimer);
    deadline = undefined;
    votes.clear();
  }

  function setPhoto(file) {
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photo = file;
    photoUrl = file ? URL.createObjectURL(file) : undefined;
  }

  function status(text, error = false) {
    const node = host.querySelector(".detect-status");
    if (!node) return;
    node.textContent = text;
    node.classList.toggle("error", error);
  }

  function goPage(next) {
    stopCamera();
    version++;
    page = next;
    render();
    window.scrollTo(0,0);
  }

  function render() {
    let title = "Culture Detection";
    let body;
    if (page === "options") {
      title = "";
      body = `<p class="detect-intro">Your journey into Nusantara starts here.</p>
        <div class="detect-art"><img alt="A phone camera framing a face" hidden><span class="detect-icon photo" aria-hidden="true"></span></div>
        <p class="detect-source-note">Choose a photo source to begin face detection.</p>
        <div class="detect-choices">${choices.map(([id,text]) =>
          `<button type="button" data-action="${id}"><span class="detect-icon ${id}" aria-hidden="true"></span>${text}</button>`,
        ).join("")}</div>
        <p class="detect-note">Use good lighting and take a clear, front-facing photo.</p>`;
    } else if (page === "manual") {
      title = "Select Your Ethnicity";
      body = '<div class="culture-list detect-cultures" aria-label="Culture collections">' + cultures.map(culture => cultureLink(culture)).join("") + '</div>';
    } else if (page === "result") {
      title = "Detection Result";
      body = `<p class="detect-intro result-intro">Here is the model’s estimate based on your photo.</p>
        <div class="detect-result result-detail">
          <img class="result-photo" alt="Photo used for detection">
          <div class="result-copy"><small>Model Estimate</small><strong class="result-label"></strong><p>${legal}</p></div>
        </div>
        ${picked ? `<a class="detect-button" href="#culture/${picked.id}">Learn More About ${picked.name} →</a>` : ""}
        ${action("retry","Try Another Photo",true)}
        <div class="detect-manual"><div><strong>Not the right result?</strong><br>Choose your ethnicity manually.</div>${action("manual","Select Manually",true)}</div>`;
    } else if (page === "upload") {
      title = "Upload Photo";
      body = `<p class="detect-intro">Select a clear, front-facing photo from your gallery.</p>
        <label class="detect-drop"><span aria-hidden="true">▧</span><strong>Tap to select a photo</strong><small>JPG, PNG, or WebP · Up to 5 MB</small>
          <input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose a photo"></label>
        <div class="upload-preview" hidden>${photoPreview()}${action("change","Change Photo",true)}</div>
        ${action("analyze","Analyze Face")}`;
    } else {
      const live = page === "live";
      title = live ? "Live Cam" : "Take a Photo";
      body = `<p class="detect-intro">${live ? "Center one face. Live Cam collects predictions for five seconds and shows the most frequent estimate." : "Position your face in front of the camera, then take a photo."}</p>
        ${photoPreview()}
        ${live ? '<progress class="detect-hold" max="5" value="0" aria-label="Live capture progress"></progress>' : ""}
        <div class="detect-camera-actions">${action("camera","Turn On Camera")}
        ${live ? action("stop","Turn Off Camera",true) : action("capture","Take a Photo")}</div>`;
    }

    host.dataset.step = page;
    host.innerHTML = `<div class="detect-top">${page === "options" ? "" : '<button type="button" data-action="back" aria-label="Go back">‹</button>'}${header()}</div>
      ${title ? `<h1>${title}</h1>` : ""}${body}<p class="detect-status" role="status" aria-live="polite"></p>`;
    const intro = host.querySelector(".detect-art img");
    if (intro) {
      intro.onload = () => { intro.hidden = false; intro.nextElementSibling.hidden = true; };
      intro.src = "./assets/detect-intro.webp";
    }
    if (page === "result") {
      host.querySelector(".result-photo").src = photoUrl;
      host.querySelector(".result-label").textContent = picked?.name ?? result?.prediction ?? "Unavailable";
    }
    if (page === "upload") updateUpload();
    const captureButton = host.querySelector('[data-action="capture"]');
    if (captureButton) captureButton.disabled = true;
    const stopButton = host.querySelector('[data-action="stop"]');
    if (stopButton) stopButton.hidden = true;
  }

  function updateUpload() {
    const preview = host.querySelector(".upload-preview");
    preview.hidden = !photoUrl;
    host.querySelector(".detect-drop").hidden = Boolean(photoUrl);
    host.querySelector('[data-action="analyze"]').disabled = !photoUrl;
    const image = preview.querySelector("img");
    if (photoUrl) {
      image.src = photoUrl;
      image.hidden = false;
      preview.querySelector(".media-empty").hidden = true;
    }
  }

  function keepResult(file, face) {
    setPhoto(file);
    result = face;
    picked = matchCulture(face.prediction);
    goPage("result");
  }

  async function requestResult(file) {
    const ownRequest = new AbortController();
    request = ownRequest;
    const timeout = setTimeout(() => ownRequest.abort(), 12000);
    try {
      return await analyzePhoto(file, ownRequest.signal);
    } catch (error) {
      if (ownRequest.signal.aborted && request === ownRequest) throw new Error("Detection timed out. Please try again.");
      throw error;
    } finally {
      clearTimeout(timeout);
      if (request === ownRequest) request = undefined;
    }
  }

  async function analyze(file) {
    if (!file || request) return;
    const current = version;
    status("Analyzing your photo…");
    const button = host.querySelector(page === "upload" ? '[data-action="analyze"]' : '[data-action="capture"]');
    if (button) button.disabled = true;
    try {
      const {faces} = await requestResult(file);
      if (current !== version) return;
      if (faces.length !== 1) throw new Error(faces.length ? "Only one face should be visible." : "No face was found. Try a brighter photo.");
      if (!faces[0].prediction) throw new Error("No estimate was available for this face. Try another photo.");
      keepResult(file, faces[0]);
    } catch (error) {
      if (current === version) status(error.message, true);
    } finally {
      if (current === version && button) button.disabled = false;
    }
  }

  async function frameFrom(video) {
    if (!video.videoWidth || video.readyState < 2) return null;
    const scale = Math.min(1, 960 / Math.max(video.videoWidth, video.videoHeight));
    capture.width = Math.round(video.videoWidth * scale);
    capture.height = Math.round(video.videoHeight * scale);
    const context = capture.getContext("2d");
    context.setTransform(-1, 0, 0, 1, capture.width, 0);
    context.drawImage(video, 0, 0, capture.width, capture.height);
    return new Promise(resolve => capture.toBlob(resolve,"image/jpeg",.85));
  }

  function startVoting(generation) {
    deadline = performance.now() + holdTime;
    const progress = host.querySelector("progress");
    progressTimer = setInterval(() => {
      progress.value = Math.min(holdTime, holdTime - (deadline - performance.now())) / 1000;
    }, 100);
    voteTimer = setTimeout(() => {
      if (generation !== cameraGeneration) return;
      let winner;
      for (const vote of votes.values()) {
        if (!winner || vote.count > winner.count) winner = vote;
      }
      keepResult(winner.frame, winner.face);
    }, holdTime);
  }

  async function liveFrame(video, generation) {
    if (generation !== cameraGeneration || !stream) return;
    try {
      const frame = await frameFrom(video);
      if (generation !== cameraGeneration) return;
      if (frame) {
        const data = await requestResult(frame);
        if (generation !== cameraGeneration) return;
        const overlay = host.querySelector("canvas");
        drawBoxes(overlay, data);
        const face = data.faces.length === 1 ? data.faces[0] : undefined;
        const prediction = typeof face?.prediction === "string" ? face.prediction.trim() : "";
        if (!prediction) {
          status(data.faces.length > 1 ? "Only one face should be visible." : "Center your face in the camera.");
        } else if (!deadline || performance.now() < deadline) {
          const culture = matchCulture(prediction);
          const label = culture?.id ?? prediction.toLowerCase();
          const previous = votes.get(label);
          votes.set(label, {count:(previous?.count ?? 0) + 1, frame, face});
          if (!deadline) startVoting(generation);
          status(`Live estimate: ${culture?.name ?? prediction}`);
        }
      }
    } catch (error) {
      if (generation !== cameraGeneration) return;
      if (deadline) {
        status("Waiting for the next prediction…");
      } else {
        stopCamera();
        render();
        status(error.message, true);
        return;
      }
    }
    if (generation === cameraGeneration) timer = setTimeout(() => void liveFrame(video,generation),350);
  }

  async function startCamera() {
    stopCamera();
    const generation = cameraGeneration;
    const button = host.querySelector('[data-action="camera"]');
    button.disabled = true;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera access requires a secure HTTPS page.");
      const incoming = await navigator.mediaDevices.getUserMedia({video:{facingMode:"user"},audio:false});
      if (generation !== cameraGeneration) {
        incoming.getTracks().forEach(track => track.stop());
        return;
      }
      stream = incoming;
      const video = host.querySelector("video");
      video.srcObject = stream;
      video.hidden = false;
      await video.play();
      if (generation !== cameraGeneration) return;
      button.hidden = page === "live";
      const media = host.querySelector(".detect-media");
      const updatePreviewRatio = () => {
        if (video.videoWidth && video.videoHeight) {
          media.style.setProperty("--camera-ratio", `${video.videoWidth} / ${video.videoHeight}`);
        }
      };
      video.onresize = updatePreviewRatio;
      updatePreviewRatio();
      media.classList.add("live-preview");

      media.querySelector(".media-empty").hidden = true;
      if (page === "live") {
        // The model already receives mirrored pixels, so its boxes match the mirrored video.
        media.querySelector("canvas").style.transform = "none";
        host.querySelector('[data-action="stop"]').hidden = false;
        void liveFrame(video, generation);
      } else {
        host.querySelector('[data-action="capture"]').disabled = false;
      }
    } catch (error) {
      if (generation !== cameraGeneration) return;
      stopCamera();
      render();
      status(error.name === "NotAllowedError" ? "Camera permission was denied." : "The camera could not start. Open the app directly and check camera permissions.",true);
    } finally {
      if (generation === cameraGeneration) button.disabled = false;
    }
  }

  host.onchange = event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size > maxPhotoSize) {
      event.target.value = "";
      status("Choose a JPG, PNG, or WebP photo up to 5 MB.",true);
      return;
    }
    setPhoto(file);
    updateUpload();
    status("");
  };

  host.onclick = async event => {
    const name = event.target.closest("[data-action]")?.dataset.action;
    if (!name) return;
    if (choices.some(([id]) => id === name)) {
      method = name;
      setPhoto();
      goPage(name);
    } else if (name === "back") {
      if (page === "options") go("home");
      else if (page === "manual") goPage("result");
      else goPage("options");
    } else if (name === "manual" && page === "result" && result?.prediction) {
      goPage("manual");
    } else if (name === "retry" || name === "change") {
      setPhoto();
      goPage(method);
      if (name === "change") host.querySelector('input[type="file"]').click();
    } else if (name === "camera") {
      void startCamera();
    } else if (name === "stop") {
      goPage(page);
    } else if (name === "capture") {
      const current = version;
      const generation = cameraGeneration;
      const frame = await frameFrom(host.querySelector("video"));
      if (frame && current === version && generation === cameraGeneration) void analyze(frame);
    } else if (name === "analyze") {
      void analyze(photo);
    }
  };

  render();
  return () => {
    version++;
    stopCamera();
    setPhoto();
  };
}
