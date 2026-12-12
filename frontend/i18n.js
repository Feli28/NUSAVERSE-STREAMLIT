// Language support (English / Bahasa Indonesia).
//
// Two layers work together:
//  1. Content (cultural texts, facts, quiz questions) has a full Indonesian copy in content-id.js.
//     The helpers at the bottom pick the right language by ID and position, so scoring never changes.
//  2. Interface text (buttons, headings, messages) is translated in the browser from the dictionary in
//     i18n-id.js. English stays the source: when English is selected nothing is touched.

import {dictionary, patterns} from "./i18n-id.js";
import {exploreId, factsId, quizId} from "./content-id.js";

const STORAGE_KEY = "nusaquest-language";
export const languages = [["en", "English"], ["id", "Bahasa Indonesia"]];

let language = "en";
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "id" || saved === "en") language = saved;
} catch {
  // Storage can be blocked; English is the safe default.
}
document.documentElement.lang = language;

export const getLanguage = () => language;
export const isIndonesian = () => language === "id";
export const dateLocale = () => (language === "id" ? "id-ID" : "en");

export function setLanguage(next) {
  if (!languages.some(([code]) => code === next) || next === language) return;
  language = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // The choice still applies until the page is closed.
  }
  document.documentElement.lang = next;
  // Screens are rebuilt from English templates, then translated again when needed.
  window.dispatchEvent(new Event("nusaquest-language"));
}

// ---------- Interface text ----------

const escapeRegExp = text => text.replace(/[.*+?^${}()[\]\\|]/g, "\\$&");
const compiledPatterns = patterns.map(([rawSource, target]) => {
  const everythingLiteral = rawSource.startsWith("!"); // values such as usernames are shown exactly as typed
  const source = everythingLiteral ? rawSource.slice(1) : rawSource;
  const literal = new Set(); // {n!} marks one value that must not be translated
  const parts = source.split(/(\{\d+!?\})/);
  const expression = parts.map(part => {
    const placeholder = /^\{(\d+)(!?)\}$/.exec(part);
    if (!placeholder) return escapeRegExp(part);
    if (placeholder[2] || everythingLiteral) literal.add(Number(placeholder[1]));
    return "(.+?)";
  }).join("");
  // Longer fixed text first so the most specific pattern wins.
  return {regex: new RegExp(`^${expression}$`), target, literal, weight: source.replace(/\{\d+!?\}/g, "").length};
}).sort((a, b) => b.weight - a.weight);

function translatePhrase(phrase) {
  if (Object.hasOwn(dictionary, phrase)) return dictionary[phrase];
  for (const {regex, target, literal} of compiledPatterns) {
    const match = regex.exec(phrase);
    if (!match) continue;
    return target.replace(/\{(\d+)\}/g, (_, index) => {
      const part = match[Number(index) + 1];
      return literal.has(Number(index)) ? part : translatePhrase(part) ?? part;
    });
  }
  return undefined;
}

// Keeps the spaces around a text node and ignores line breaks from templates.
function translateText(raw) {
  const phrase = raw.replace(/\s+/g, " ").trim();
  if (!phrase) return raw;
  const result = translatePhrase(phrase);
  if (result === undefined) return raw;
  return raw.match(/^\s*/)[0] + result + raw.match(/\s*$/)[0];
}

const ATTRIBUTES = ["aria-label", "placeholder", "title", "alt"];
const SKIPPED = "script, style, textarea";
// The closest translate attribute decides, as in HTML: translate="no" skips an element and its children
// unless a child says translate="yes".
const isSkipped = element => Boolean(element?.closest(SKIPPED)) || element?.closest("[translate]")?.getAttribute("translate") === "no";

function translateNode(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    if (isSkipped(node.parentElement)) return;
    const next = translateText(node.nodeValue);
    if (next !== node.nodeValue) node.nodeValue = next;
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE || isSkipped(node)) return;
  translateAttributes(node);
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  for (let current = walker.nextNode(); current; current = walker.nextNode()) {
    if (current.nodeType === Node.TEXT_NODE) {
      if (!isSkipped(current.parentElement)) {
        const next = translateText(current.nodeValue);
        if (next !== current.nodeValue) current.nodeValue = next;
      }
    } else if (!isSkipped(current)) {
      translateAttributes(current);
    }
  }
}

function translateAttributes(element) {
  for (const name of ATTRIBUTES) {
    const value = element.getAttribute(name);
    if (!value) continue;
    const next = translateText(value);
    if (next !== value) element.setAttribute(name, next);
  }
}

const observer = new MutationObserver(records => {
  if (language !== "id") return;
  for (const record of records) {
    if (record.type === "childList") {
      for (const node of record.addedNodes) translateNode(node);
    } else if (record.type === "characterData") {
      translateNode(record.target);
    } else if (record.type === "attributes") {
      translateAttributes(record.target);
    }
  }
  observer.takeRecords(); // changes made above are not new work
});

export function startTranslation(root = document.body) {
  observer.observe(root, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ATTRIBUTES,
  });
  if (language === "id") translateNode(root);
}

// Translates a single string (for text that is not rendered through the page, such as dialogs).
export function translate(text) {
  if (language !== "id") return text;
  return translateText(text);
}

// ---------- Content ----------

// Cultural topic entries: [title, description, illustrations]
export function localizeTopicEntries(cultureId, topicId, entries) {
  if (language !== "id") return entries;
  const copy = exploreId[cultureId]?.[topicId];
  if (!copy || copy.length !== entries.length) return entries;
  return entries.map(([, , illustrations], index) => [copy[index][0], copy[index][1], illustrations]);
}

// Fun facts: [title, text, art?]
export function localizeFacts(cultureId, entries) {
  if (language !== "id") return entries;
  const copy = factsId[cultureId];
  if (!copy || copy.length !== entries.length) return entries;
  return entries.map(([, , art], index) => art ? [copy[index][0], copy[index][1], art] : [copy[index][0], copy[index][1]]);
}

// Quiz text only. Answers keep using the English data, so a correct choice stays correct.
export function questionText(kind, key, question) {
  if (language !== "id") return {prompt: question.prompt, options: question.options};
  const copy = kind === "mini" ? quizId.mini[key.culture]?.[key.index] : quizId[kind]?.[question.id];
  if (!copy || copy.options.length !== question.options.length) return {prompt: question.prompt, options: question.options};
  return copy;
}
