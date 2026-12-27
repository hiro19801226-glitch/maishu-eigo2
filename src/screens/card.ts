import { button, el } from '../dom';
import { play } from '../player';
import { cardContent } from '../theme-html';
import type { ListedWord } from '../words';

/** タップすると単語を読み上げるカード */
export function createCard(word: ListedWord): HTMLElement {
  const card = button('card', '', (self) => void play(self, word.word));
  card.innerHTML = cardContent(word);
  return card;
}

export function createCards(words: ListedWord[]): HTMLElement {
  const cards = el('div', 'cards');
  cards.append(...words.map(createCard));
  return cards;
}
