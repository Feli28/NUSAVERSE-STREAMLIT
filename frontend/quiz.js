import {facts} from "./cultures.js";

function quizItem(id, fact, prompt) {
  const distractors = facts.filter(other => other.topic === fact.topic && other.name !== fact.name);
  const options = Array.from({length:3}, (_, index) => distractors[(id + index) % distractors.length].name);
  options.splice(id % 4, 0, fact.name);
  return {id, prompt, options, answer:fact.name};
}

export function miniQuiz(culture) {
  return facts.filter(fact => fact.cultureId === culture.id)
    .map((fact,index) => quizItem(index,fact,fact.text));
}
