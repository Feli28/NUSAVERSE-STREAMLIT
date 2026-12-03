import {exploreContent, galleryTopics} from "./explore-content.js";
import {traditionalMusic} from "./cultures.js";

export function miniQuiz(culture) {
  const preferred = {
    dance: culture.entries[0][0],
    attire: culture.entries[1][0],
    food: culture.entries[3][0],
    music: traditionalMusic[culture.id][0],
  };
  const prompts = {
    dance:"Which dance is covered in this gallery?",
    music:"Which instrument is covered in this gallery?",
    attire:"Which item of attire is covered in this gallery?",
    food:"Which food is covered in this gallery?",
  };
  const material = exploreContent[culture.id];
  return galleryTopics.map(({id:topic}, index) => {
    const entries = material[topic];
    const names = new Set(entries.map(([name]) => name));
    const answer = names.has(preferred[topic]) ? preferred[topic] : entries[0][0];
    const otherNames = Object.values(exploreContent).flatMap(item => item[topic].map(([name]) => name));
    const distractors = [...new Set(otherNames)].filter(name => !names.has(name));
    const options = distractors.slice(index, index + 3);
    options.splice(index, 0, answer);
    return {id:index, prompt:prompts[topic], options, answer};
  });
}
