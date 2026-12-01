import {facts} from "./cultures.js";

function quizItem(id, fact, prompt, visual = "") {
  const distractors = facts.filter(other => other.topic === fact.topic && other.name !== fact.name);
  const options = Array.from({length:3}, (_, index) => distractors[(id + index) % distractors.length].name);
  options.splice(id % 4, 0, fact.name);
  return {id, prompt, visual, options, answer:fact.name};
}

const pictureFacts = [0,1,2,3,5,6,7,8,9,10,11,14,16,20,22,26];
export const quizzes = {
  quick:[
    ...facts.map((fact,index) => quizItem(index,fact,`Apa nama ${fact.topic.toLowerCase()} dalam koleksi ${fact.cultureName} yang cocok dengan petunjuk ini? ${fact.text}`)),
    ...facts.slice(0,12).map((fact,index) => quizItem(28+index,fact,`Istilah mana yang sesuai dengan deskripsi ini? ${fact.text}`)),
  ],
  picture:pictureFacts.map((index,id) => {
    const fact = facts[index];
    return quizItem(id,fact,`Tebak dari ikon dan petunjuk ini. ${fact.text}`,fact.icon);
  }),
};

export function miniQuiz(culture) {
  return facts.filter(fact => fact.cultureId === culture.id)
    .map((fact,index) => quizItem(index,fact,fact.text));
}
