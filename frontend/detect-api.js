import {predictInStreamlit} from "./bridge.js";
import {session} from "./session.js";
import {cultures} from "./cultures.js";

const aliases = {
  ambonese:"ambon", ambon:"ambon", maluku:"ambon",
  batak:"batak", "batak toba":"batak",
  chinese:"chinese", tionghoa:"chinese",
  jawa:"javanese", javanese:"javanese",
  kalimantan:"kalimantan", dayak:"kalimantan",
  toraja:"toraja",
  papua:"papuan", papuan:"papuan",
};

// If the trained model returns numbers, add the training label mapping here.
// Example shape: {"<model label>": "<culture id>"}.
const trainedLabels = {};

export function matchCulture(label) {
  if (typeof label !== "string") return undefined;
  const normalized = label.trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");
  const id = Object.hasOwn(trainedLabels, normalized) ? trainedLabels[normalized]
    : Object.hasOwn(aliases, normalized) ? aliases[normalized] : normalized;
  return cultures.find(culture => culture.id === id);
}

export async function analyzePhoto(blob, signal) {
  const encoded = await new Promise((resolve,reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = () => reject(new Error("The photo could not be read."));
    reader.readAsDataURL(blob);
  });
  const data = await predictInStreamlit(encoded, session.access_token, signal);
  if (data.status !== 200) throw new Error(data.error || "The photo could not be analyzed.");
  if (!Array.isArray(data?.faces) || !(data.width > 0) || !(data.height > 0)) {
    throw new Error("The detection service returned an invalid result.");
  }
  return data;
}

export function drawBoxes(canvas, result) {
  canvas.width = result.width;
  canvas.height = result.height;
  const ctx = canvas.getContext("2d");
  ctx.strokeStyle = "#ffdc73";
  ctx.lineWidth = Math.max(3, result.width / 160);
  for (const {box} of result.faces) {
    if (!Array.isArray(box) || box.length !== 4 || !box.every(Number.isFinite)) continue;
    const [x1,y1,x2,y2] = box;
    ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
  }
}
