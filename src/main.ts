import './style.css';
import './move';
import { findOpponent, type Monster } from './monsters';
import { getRecord } from './progress';
import { createSession, filterWords, pickWords, type Session } from './quiz';
import { createHome } from './screens/home';
import { createList } from './screens/list';
import { showQuiz } from './screens/quiz';
import { createZukan } from './screens/zukan';
import { settings } from './settings';
import { allWords, type ListedWord } from './words';

const app = document.querySelector<HTMLElement>('#app')!;

let session: Session | null = null;

const goHome = () => navigate('');

function createScreen(): HTMLElement {
  if (location.hash === '#list') return createList(goHome);
  if (location.hash === '#zukan') return createZukan(goHome);
  return createHome({
    onStart: startRound,
    onList: () => navigate('#list'),
    onZukan: () => navigate('#zukan'),
  });
}

function render() {
  if (location.hash === '#quiz' && session) {
    showQuiz(app, session, {
      onRetry: startRound,
      onReview: (words) => startQuiz(words, null),
      onHome: goHome,
    });
    return;
  }
  app.replaceChildren(createScreen());
  window.scrollTo(0, 0);
}

/** 端末の「もどる」でサイトから出てしまわないように、画面ごとに履歴を残す */
function navigate(hash: '' | '#quiz' | '#list' | '#zukan') {
  if (location.hash !== hash) history.pushState(null, '', hash || location.pathname + location.search);
  render();
}

function startQuiz(words: ListedWord[], monster: Monster | null) {
  session = createSession(words, allWords, monster);
  navigate('#quiz');
}

function startRound() {
  const words = pickWords(filterWords(allWords, settings), (id) => getRecord(id)?.lastCorrect);
  startQuiz(words, findOpponent(settings));
}

window.addEventListener('hashchange', render);
// クイズの途中で再読み込みすると続きがないので、ホームから始める
if (location.hash === '#quiz') history.replaceState(null, '', location.pathname + location.search);
render();
