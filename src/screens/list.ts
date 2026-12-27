import { button, el } from '../dom';
import { allWords, groupByTheme } from '../words';
import { createCards } from './card';

export function createList(onHome: () => void): HTMLElement {
  const screen = el('div');
  screen.append(
    button('sub-button', 'さいしょにもどる', onHome),
    el('p', 'lead', 'ことばをタップすると、えいごの音が聞こえるよ。'),
  );
  for (const { label, words } of groupByTheme(allWords)) {
    const section = el('section');
    section.append(el('h2', 'theme-title', `${label}（${words.length}語）`), createCards(words));
    screen.append(section);
  }
  return screen;
}
