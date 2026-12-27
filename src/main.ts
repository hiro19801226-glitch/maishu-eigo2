import './style.css';
import { getRecord } from './progress';
import { createSession, pickWords, type Session } from './quiz';
import { createHome } from './screens/home';
import { createList } from './screens/list';
import { showQuiz } from './screens/quiz';
import { allWords, type ListedWord } from './words';

const app = document.querySelector<HTMLElement>('#app')!;

let session: Session | null = null;
/** ホームで選んだ範囲の単語 */
let pool: ListedWord[] = [];

function render() {
  if (location.hash === '#quiz' && session) {
    showQuiz(app, session, {
      onRetry: startRound,
      onReview: startQuiz,
      onHome: () => navigate(''),
    });
    return;
  }
  app.replaceChildren(
    location.hash === '#list'
      ? createList(() => navigate(''))
      : createHome(
          (words) => {
            pool = words;
            startRound();
          },
          () => navigate('#list'),
        ),
  );
  window.scrollTo(0, 0);
}

/** 端末の「もどる」でサイトから出てしまわないように、画面ごとに履歴を残す */
function navigate(hash: '' | '#quiz' | '#list') {
  if (location.hash !== hash) history.pushState(null, '', hash || location.pathname + location.search);
  render();
}

function startQuiz(words: ListedWord[]) {
  session = createSession(words, allWords);
  navigate('#quiz');
}

function startRound() {
  startQuiz(pickWords(pool, (id) => getRecord(id)?.lastCorrect));
}

window.addEventListener('hashchange', render);
// クイズの途中で再読み込みすると続きがないので、ホームから始める
if (location.hash === '#quiz') history.replaceState(null, '', location.pathname + location.search);
render();
