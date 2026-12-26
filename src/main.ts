import './style.css';
import { speak, type SpeakResult } from './speech';
import { THEME_LABELS, type Word } from './types';
import { weeks } from './words';

const MESSAGES: Record<SpeakResult, string> = {
  ok: '',
  unsupported: 'このブラウザでは、音を出せません。',
  'no-voice': '英語の音声が見つかりません。端末の設定で、英語の音声を入れてください。',
  failed: '音を出せませんでした。もう一度タップしてください。',
};

const list = document.querySelector<HTMLElement>('#list')!;
const status = document.querySelector<HTMLElement>('#status')!;

let playing: HTMLElement | null = null;
let playCount = 0;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text = '', lang = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  if (lang) node.lang = lang;
  return node;
}

async function play(card: HTMLElement, word: Word) {
  const turn = ++playCount;
  playing?.classList.remove('playing');
  playing = card;
  card.classList.add('playing');
  status.textContent = '';

  const result = await speak(word.word);

  // 再生中に次のタップ（同じカードを含む）があったら、表示はそちらに任せる
  if (turn !== playCount) return;
  card.classList.remove('playing');
  playing = null;
  status.textContent = MESSAGES[result];
}

function createCard(word: Word): HTMLElement {
  const card = el('button', 'card');
  card.type = 'button';
  card.append(
    el('span', 'word', word.word, 'en'),
    el('span', 'meaning', word.meaning_ja),
    el('span', 'example-en', word.example_en, 'en'),
    el('span', 'example-ja', word.example_ja),
    el('span', 'tags', `${THEME_LABELS[word.theme] ?? word.theme}・${word.grade_band}年`),
  );
  card.addEventListener('click', () => void play(card, word));
  return card;
}

for (const { week, words } of weeks) {
  const section = el('section', 'week');
  const cards = el('div', 'cards');
  cards.append(...words.map(createCard));
  section.append(el('h2', 'week-title', `${week}（${words.length}語）`), cards);
  list.append(section);
}
