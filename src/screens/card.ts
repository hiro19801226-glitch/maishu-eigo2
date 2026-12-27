import { button, el } from '../dom';
import { play } from '../player';
import type { ListedWord } from '../words';

/** タップすると単語を読み上げるカード */
export function createCard(word: ListedWord): HTMLElement {
  const card = button('card', '', (self) => void play(self, word.word));
  card.append(
    el('span', 'word', word.word, 'en'),
    el('span', 'meaning', word.meaning_ja),
    el('span', 'example-en', word.example_en, 'en'),
    el('span', 'example-ja', word.example_ja),
    el('span', 'tags', `${word.grade_band}年・${word.week}`),
  );
  return card;
}

export function createCards(words: ListedWord[]): HTMLElement {
  const cards = el('div', 'cards');
  cards.append(...words.map(createCard));
  return cards;
}
