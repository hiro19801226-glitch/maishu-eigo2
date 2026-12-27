import { button, el } from '../dom';
import { play } from '../player';
import { recordAnswer } from '../progress';
import { missedWords, type Question, type Session } from '../quiz';
import type { ListedWord } from '../words';
import { createCards } from './card';

interface QuizActions {
  onRetry: () => void;
  onReview: (words: ListedWord[]) => void;
  onHome: () => void;
}

/** app にクイズ画面を出す。最後まで答えると、同じ場所にけっかを出す */
export function showQuiz(app: HTMLElement, session: Session, actions: QuizActions) {
  const screen = el('div', 'quiz');
  // 画面が変わったことを、キーボードや読み上げソフトの利用者にも伝わるようにする
  screen.tabIndex = -1;

  function next() {
    const question = session.questions[session.results.length];
    screen.replaceChildren(...(question ? createQuestion(question) : createResult()));
    window.scrollTo(0, 0);
    screen.focus({ preventScroll: true });
    // タップの処理の中で呼ばないと、音を出せないブラウザがある
    if (question) void play(screen.querySelector<HTMLElement>('.listen')!, question.word.word);
  }

  function createQuestion({ word, choices }: Question): HTMLElement[] {
    const number = session.results.length + 1;
    const total = session.questions.length;

    const top = el('div', 'quiz-top');
    top.append(el('p', '', `${number} / ${total}もん`), button('sub-button', 'やめる', actions.onHome));

    const prompt = el('div', 'prompt');
    prompt.append(
      el('h2', 'prompt-word', word.word, 'en'),
      button('listen', 'もう1回聞く', (self) => void play(self, word.word)),
    );

    const feedback = el('div', 'feedback');
    feedback.setAttribute('role', 'status');
    const answers = el('div', 'choices');
    const buttons = choices.map((choice) =>
      button('choice', choice.meaning_ja, (self) => {
        const correct = choice === word;
        session.results.push(correct);
        recordAnswer(word.id, correct);

        for (const [i, b] of buttons.entries()) {
          b.disabled = true;
          if (choices[i] === word) b.classList.add('correct');
        }
        if (!correct) self.classList.add('wrong');

        feedback.classList.add(correct ? 'good' : 'bad');
        feedback.append(
          el('p', 'verdict', correct ? 'せいかい！' : `ざんねん。こたえは「${word.meaning_ja}」`),
          el('p', '', word.example_en, 'en'),
          el('p', 'example-ja', word.example_ja),
        );
        const nextButton = button('main-button', number < total ? 'つぎへ' : 'けっかを見る', next);
        const bottom = el('div', 'quiz-bottom');
        bottom.append(
          button('listen', 'れいぶんを聞く', (b) => void play(b, word.example_en)),
          nextButton,
        );
        screen.append(bottom);
        nextButton.focus({ preventScroll: true });
        bottom.scrollIntoView({ block: 'nearest' });
      }),
    );
    answers.append(...buttons);

    return [top, prompt, el('p', 'ask', 'いみはどれかな？'), answers, feedback];
  }

  function createResult(): HTMLElement[] {
    const missed = missedWords(session);
    const total = session.questions.length;
    const score = el('div', 'score');
    score.append(
      el('h2', '', `${total}もん中 ${total - missed.length}もん せいかい！`),
      el('p', '', missed.length === 0 ? 'ぜんぶせいかい。すごい！' : 'まちがえたことばを、もう1回やってみよう。'),
    );

    const buttons = el('div', 'result-buttons');
    if (missed.length > 0) {
      buttons.append(
        button('main-button', 'まちがえたことばをもう1回', () => actions.onReview(missed)),
      );
    }
    buttons.append(
      button(missed.length > 0 ? 'sub-button' : 'main-button', 'つぎのもんだいへ', actions.onRetry),
      button('sub-button', 'さいしょにもどる', actions.onHome),
    );

    if (missed.length === 0) return [score, buttons];
    return [
      score,
      buttons,
      el('h2', 'theme-title', 'まちがえたことば（タップすると音が聞こえるよ）'),
      createCards(missed),
    ];
  }

  app.replaceChildren(screen);
  next();
}
